import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../types';
import { executeQuery } from '../utils/database';

export const createActivity = async (req: AuthRequest, res: Response) => {
  try {
    const {
      agreement_id,
      meeting_id,
      descripcion,
      responsable_id,
      fecha_limite,
      estado = 'pendiente'
    } = req.body;

    // Validations
    if (!descripcion || !responsable_id || !fecha_limite) {
      return res.status(400).json({
        error: 'Descripción, responsable y fecha límite son requeridos'
      });
    }

    if (!agreement_id && !meeting_id) {
      return res.status(400).json({
        error: 'Se debe especificar agreement_id o meeting_id'
      });
    }

    const activityId = uuidv4();

    // Create activity
    await executeQuery(
      `INSERT INTO activities (id, agreement_id, meeting_id, descripcion, responsable_id, fecha_limite, estado, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, @6, GETDATE())`,
      [
        activityId,
        agreement_id || null,
        meeting_id || null,
        descripcion,
        responsable_id,
        new Date(fecha_limite),
        estado
      ]
    );

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
      [
        uuidv4(),
        req.user!.id,
        'ACTIVITY_CREATE',
        'activities',
        activityId,
        `Actividad creada: ${descripcion.substring(0, 50)}...`
      ]
    );

    res.status(201).json({
      message: 'Actividad creada exitosamente',
      activity: {
        id: activityId,
        descripcion,
        responsable_id,
        fecha_limite,
        estado
      }
    });
  } catch (error) {
    console.error('Create activity error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateActivity = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { estado, descripcion, responsable_id, fecha_limite } = req.body;

    // Check if activity exists
    const existingActivity = await executeQuery(
      'SELECT id FROM activities WHERE id = @0',
      [id]
    );

    if (existingActivity.recordset.length === 0) {
      return res.status(404).json({ error: 'Actividad no encontrada' });
    }

    // Build dynamic update query
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 0;

    if (estado !== undefined) {
      updates.push(`estado = @${paramIndex}`);
      params.push(estado);
      paramIndex++;
    }

    if (descripcion !== undefined) {
      updates.push(`descripcion = @${paramIndex}`);
      params.push(descripcion);
      paramIndex++;
    }

    if (responsable_id !== undefined) {
      updates.push(`responsable_id = @${paramIndex}`);
      params.push(responsable_id);
      paramIndex++;
    }

    if (fecha_limite !== undefined) {
      updates.push(`fecha_limite = @${paramIndex}`);
      params.push(new Date(fecha_limite));
      paramIndex++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    params.push(id);

    const query = `UPDATE activities SET ${updates.join(', ')} WHERE id = @${paramIndex}`;

    await executeQuery(query, params);

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
      [
        uuidv4(),
        req.user!.id,
        'ACTIVITY_UPDATE',
        'activities',
        id,
        `Actividad actualizada: estado=${estado || 'sin cambios'}`
      ]
    );

    res.json({
      message: 'Actividad actualizada exitosamente'
    });
  } catch (error) {
    console.error('Update activity error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getActivities = async (req: AuthRequest, res: Response) => {
  try {
    const { estado, responsable_id, fecha_limite_desde, fecha_limite_hasta } = req.query;

    let query = `
      SELECT ac.*, 
             u.nombre_completo as responsable_nombre,
             a.descripcion as acuerdo_descripcion,
             m.fecha as meeting_fecha,
             DATEDIFF(day, GETDATE(), ac.fecha_limite) as dias_restantes
      FROM activities ac
      LEFT JOIN users u ON ac.responsable_id = u.id
      LEFT JOIN agreements a ON ac.agreement_id = a.id
      LEFT JOIN meetings m ON ac.meeting_id = m.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 0;

    if (estado) {
      query += ` AND ac.estado = @${paramIndex}`;
      params.push(estado);
      paramIndex++;
    }

    if (responsable_id) {
      query += ` AND ac.responsable_id = @${paramIndex}`;
      params.push(responsable_id);
      paramIndex++;
    }

    if (fecha_limite_desde) {
      query += ` AND ac.fecha_limite >= @${paramIndex}`;
      params.push(new Date(fecha_limite_desde as string));
      paramIndex++;
    }

    if (fecha_limite_hasta) {
      query += ` AND ac.fecha_limite <= @${paramIndex}`;
      params.push(new Date(fecha_limite_hasta as string));
      paramIndex++;
    }

    query += ` ORDER BY ac.fecha_limite ASC`;

    const activitiesResult = await executeQuery(query, params);

    res.json({
      activities: activitiesResult.recordset
    });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};