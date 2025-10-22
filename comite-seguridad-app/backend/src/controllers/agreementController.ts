import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../types';
import { executeQuery } from '../utils/database';

export const updateAgreement = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { estado, responsable_id, fecha_limite, descripcion } = req.body;

    // Check if agreement exists
    const existingAgreement = await executeQuery(
      'SELECT meeting_id FROM agreements WHERE id = @0',
      [id]
    );

    if (existingAgreement.recordset.length === 0) {
      return res.status(404).json({ error: 'Acuerdo no encontrado' });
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

    if (descripcion !== undefined) {
      updates.push(`descripcion = @${paramIndex}`);
      params.push(descripcion);
      paramIndex++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    updates.push(`updated_at = GETDATE()`);
    params.push(id);

    const query = `UPDATE agreements SET ${updates.join(', ')} WHERE id = @${paramIndex}`;

    await executeQuery(query, params);

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
      [
        uuidv4(),
        req.user!.id,
        'AGREEMENT_UPDATE',
        'agreements',
        id,
        `Acuerdo actualizado: estado=${estado || 'sin cambios'}`
      ]
    );

    res.json({
      message: 'Acuerdo actualizado exitosamente'
    });
  } catch (error) {
    console.error('Update agreement error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getAgreements = async (req: AuthRequest, res: Response) => {
  try {
    const { estado, responsable_id, fecha_limite_desde, fecha_limite_hasta } = req.query;

    let query = `
      SELECT a.*, 
             u.nombre_completo as responsable_nombre,
             m.fecha as meeting_fecha,
             m.tipo as meeting_tipo,
             DATEDIFF(day, GETDATE(), a.fecha_limite) as dias_restantes
      FROM agreements a
      LEFT JOIN users u ON a.responsable_id = u.id
      LEFT JOIN meetings m ON a.meeting_id = m.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 0;

    if (estado) {
      query += ` AND a.estado = @${paramIndex}`;
      params.push(estado);
      paramIndex++;
    }

    if (responsable_id) {
      query += ` AND a.responsable_id = @${paramIndex}`;
      params.push(responsable_id);
      paramIndex++;
    }

    if (fecha_limite_desde) {
      query += ` AND a.fecha_limite >= @${paramIndex}`;
      params.push(new Date(fecha_limite_desde as string));
      paramIndex++;
    }

    if (fecha_limite_hasta) {
      query += ` AND a.fecha_limite <= @${paramIndex}`;
      params.push(new Date(fecha_limite_hasta as string));
      paramIndex++;
    }

    query += ` ORDER BY a.fecha_limite ASC`;

    const agreementsResult = await executeQuery(query, params);

    res.json({
      agreements: agreementsResult.recordset
    });
  } catch (error) {
    console.error('Get agreements error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};