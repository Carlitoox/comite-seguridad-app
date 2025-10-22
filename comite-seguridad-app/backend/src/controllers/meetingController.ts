import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../types';
import { executeQuery } from '../utils/database';

export const createMeeting = async (req: AuthRequest, res: Response) => {
  try {
    const {
      fecha,
      tipo,
      descripcion,
      plan_anual_id,
      participantes,
      acuerdos
    } = req.body;

    // Validations
    if (!fecha || !tipo || !descripcion || !participantes || !acuerdos) {
      return res.status(400).json({
        error: 'Todos los campos son requeridos: fecha, tipo, descripcion, participantes, acuerdos'
      });
    }

    if (!['ordinaria', 'extraordinaria', 'trimestral', 'anual'].includes(tipo)) {
      return res.status(400).json({ error: 'Tipo de reunión inválido' });
    }

    const meetingId = uuidv4();
    const userId = req.user!.id;

    // Start transaction
    await executeQuery('BEGIN TRANSACTION');

    try {
      // Create meeting
      await executeQuery(
        `INSERT INTO meetings (id, fecha, tipo, descripcion, plan_anual_id, created_by, created_at) 
         VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
        [meetingId, new Date(fecha), tipo, descripcion, plan_anual_id || null, userId]
      );

      // Add participants
      for (const participante of participantes) {
        await executeQuery(
          `INSERT INTO meeting_participants (meeting_id, user_id, role_in_meeting, created_at) 
           VALUES (@0, @1, @2, GETDATE())`,
          [meetingId, participante.user_id, participante.role_in_meeting]
        );
      }

      // Create agreements
      for (const acuerdo of acuerdos) {
        const acuerdoId = uuidv4();
        await executeQuery(
          `INSERT INTO agreements (id, meeting_id, descripcion, estado, responsable_id, fecha_limite, created_at, updated_at) 
           VALUES (@0, @1, @2, @3, @4, @5, GETDATE(), GETDATE())`,
          [
            acuerdoId,
            meetingId,
            acuerdo.descripcion,
            'pendiente',
            acuerdo.responsable_id,
            new Date(acuerdo.fecha_limite)
          ]
        );
      }

      // Log the action
      await executeQuery(
        `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
         VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
        [
          uuidv4(),
          userId,
          'MEETING_CREATE',
          'meetings',
          meetingId,
          `Reunión ${tipo} creada: ${descripcion.substring(0, 50)}...`
        ]
      );

      await executeQuery('COMMIT TRANSACTION');

      res.status(201).json({
        message: 'Reunión creada exitosamente',
        meeting: {
          id: meetingId,
          fecha,
          tipo,
          descripcion,
          participantes,
          acuerdos
        }
      });

    } catch (error) {
      await executeQuery('ROLLBACK TRANSACTION');
      throw error;
    }

  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getMeetings = async (req: AuthRequest, res: Response) => {
  try {
    const { fecha_desde, fecha_hasta, tipo } = req.query;

    let query = `
      SELECT m.*, u.nombre_completo as created_by_name,
             (SELECT COUNT(*) FROM meeting_participants mp WHERE mp.meeting_id = m.id) as participantes_count,
             (SELECT COUNT(*) FROM agreements a WHERE a.meeting_id = m.id) as acuerdos_count
      FROM meetings m
      LEFT JOIN users u ON m.created_by = u.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 0;

    if (fecha_desde) {
      query += ` AND m.fecha >= @${paramIndex}`;
      params.push(new Date(fecha_desde as string));
      paramIndex++;
    }

    if (fecha_hasta) {
      query += ` AND m.fecha <= @${paramIndex}`;
      params.push(new Date(fecha_hasta as string));
      paramIndex++;
    }

    if (tipo) {
      query += ` AND m.tipo = @${paramIndex}`;
      params.push(tipo);
      paramIndex++;
    }

    query += ` ORDER BY m.fecha DESC`;

    const meetingsResult = await executeQuery(query, params);

    res.json({
      meetings: meetingsResult.recordset
    });
  } catch (error) {
    console.error('Get meetings error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getMeetingById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Get meeting details
    const meetingResult = await executeQuery(
      `SELECT m.*, u.nombre_completo as created_by_name, p.descripcion as plan_anual_desc
       FROM meetings m
       LEFT JOIN users u ON m.created_by = u.id
       LEFT JOIN plans_annual p ON m.plan_anual_id = p.id
       WHERE m.id = @0`,
      [id]
    );

    if (meetingResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Reunión no encontrada' });
    }

    const meeting = meetingResult.recordset[0];

    // Get participants
    const participantsResult = await executeQuery(
      `SELECT mp.*, u.nombre_completo, u.cargo, u.email
       FROM meeting_participants mp
       JOIN users u ON mp.user_id = u.id
       WHERE mp.meeting_id = @0`,
      [id]
    );

    // Get agreements
    const agreementsResult = await executeQuery(
      `SELECT a.*, u.nombre_completo as responsable_nombre
       FROM agreements a
       LEFT JOIN users u ON a.responsable_id = u.id
       WHERE a.meeting_id = @0
       ORDER BY a.created_at`,
      [id]
    );

    // Get activities for each agreement
    const agreementsWithActivities = await Promise.all(
      agreementsResult.recordset.map(async (agreement: any) => {
        const activitiesResult = await executeQuery(
          `SELECT ac.*, u.nombre_completo as responsable_nombre
           FROM activities ac
           LEFT JOIN users u ON ac.responsable_id = u.id
           WHERE ac.agreement_id = @0
           ORDER BY ac.created_at`,
          [agreement.id]
        );

        return {
          ...agreement,
          actividades: activitiesResult.recordset
        };
      })
    );

    res.json({
      meeting: {
        ...meeting,
        participantes: participantsResult.recordset,
        acuerdos: agreementsWithActivities
      }
    });
  } catch (error) {
    console.error('Get meeting error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateMeeting = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { fecha, tipo, descripcion, plan_anual_id } = req.body;

    // Check if meeting exists
    const existingMeeting = await executeQuery(
      'SELECT id FROM meetings WHERE id = @0',
      [id]
    );

    if (existingMeeting.recordset.length === 0) {
      return res.status(404).json({ error: 'Reunión no encontrada' });
    }

    // Update meeting
    await executeQuery(
      `UPDATE meetings 
       SET fecha = @0, tipo = @1, descripcion = @2, plan_anual_id = @3 
       WHERE id = @4`,
      [new Date(fecha), tipo, descripcion, plan_anual_id || null, id]
    );

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
      [
        uuidv4(),
        req.user!.id,
        'MEETING_UPDATE',
        'meetings',
        id,
        `Reunión actualizada: ${descripcion.substring(0, 50)}...`
      ]
    );

    res.json({
      message: 'Reunión actualizada exitosamente'
    });
  } catch (error) {
    console.error('Update meeting error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};