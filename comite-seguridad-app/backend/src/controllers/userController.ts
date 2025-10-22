import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../types';
import { executeQuery } from '../utils/database';

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const { nombre_completo, cargo, email, role } = req.body;

    // Validations
    if (!nombre_completo || !cargo || !email || !role) {
      return res.status(400).json({ 
        error: 'Todos los campos son requeridos: nombre_completo, cargo, email, role' 
      });
    }

    if (!['ADMIN', 'MIEMBRO'].includes(role)) {
      return res.status(400).json({ error: 'Role debe ser ADMIN o MIEMBRO' });
    }

    // Check if user already exists
    const existingUser = await executeQuery(
      'SELECT id FROM users WHERE email = @0',
      [email]
    );

    if (existingUser.recordset.length > 0) {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }

    // Generate temporary password
    const tempPassword = generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 12);
    const userId = uuidv4();

    // Create user
    await executeQuery(
      `INSERT INTO users (id, nombre_completo, cargo, email, password_hash, role, must_change_password, created_at, updated_at) 
       VALUES (@0, @1, @2, @3, @4, @5, 1, GETDATE(), GETDATE())`,
      [userId, nombre_completo, cargo, email, passwordHash, role]
    );

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
      [
        uuidv4(), 
        req.user!.id, 
        'USER_CREATE', 
        'users', 
        userId, 
        `Usuario creado: ${email} con rol ${role}`
      ]
    );

    // In a real application, send email with temporary password
    console.log(`Usuario creado: ${email}, Contraseña temporal: ${tempPassword}`);

    res.status(201).json({
      message: 'Usuario creado exitosamente',
      user: {
        id: userId,
        nombre_completo,
        cargo,
        email,
        role,
        tempPassword // Solo para desarrollo, en producción enviar por email
      }
    });

  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const usersResult = await executeQuery(
      `SELECT id, nombre_completo, cargo, email, role, created_at, updated_at 
       FROM users 
       ORDER BY nombre_completo`
    );

    res.json({
      users: usersResult.recordset
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getUserById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const userResult = await executeQuery(
      `SELECT id, nombre_completo, cargo, email, role, created_at, updated_at 
       FROM users 
       WHERE id = @0`,
      [id]
    );

    if (userResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({
      user: userResult.recordset[0]
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { nombre_completo, cargo, email, role } = req.body;

    // Check if user exists
    const existingUser = await executeQuery(
      'SELECT id FROM users WHERE id = @0',
      [id]
    );

    if (existingUser.recordset.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Update user
    await executeQuery(
      `UPDATE users 
       SET nombre_completo = @0, cargo = @1, email = @2, role = @3, updated_at = GETDATE() 
       WHERE id = @4`,
      [nombre_completo, cargo, email, role, id]
    );

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
      [
        uuidv4(), 
        req.user!.id, 
        'USER_UPDATE', 
        'users', 
        id, 
        `Usuario actualizado: ${email}`
      ]
    );

    res.json({
      message: 'Usuario actualizado exitosamente',
      user: {
        id,
        nombre_completo,
        cargo,
        email,
        role
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Cannot delete yourself
    if (id === req.user!.id) {
      return res.status(400).json({ error: 'No puedes eliminar tu propio usuario' });
    }

    // Check if user exists
    const existingUser = await executeQuery(
      'SELECT email FROM users WHERE id = @0',
      [id]
    );

    if (existingUser.recordset.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const userEmail = existingUser.recordset[0].email;

    // Delete user
    await executeQuery('DELETE FROM users WHERE id = @0', [id]);

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
      [
        uuidv4(), 
        req.user!.id, 
        'USER_DELETE', 
        'users', 
        id, 
        `Usuario eliminado: ${userEmail}`
      ]
    );

    res.json({
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const resetUserPassword = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Generate new temporary password
    const tempPassword = generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 12);

    // Update password
    await executeQuery(
      `UPDATE users 
       SET password_hash = @0, must_change_password = 1, updated_at = GETDATE() 
       WHERE id = @1`,
      [passwordHash, id]
    );

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
      [
        uuidv4(), 
        req.user!.id, 
        'PASSWORD_RESET', 
        'users', 
        id, 
        'Contraseña reseteada por administrador'
      ]
    );

    res.json({
      message: 'Contraseña reseteada exitosamente',
      tempPassword // En producción, enviar por email
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Helper function to generate temporary password
function generateTemporaryPassword(): string {
  const length = 10;
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
  let password = '';
  
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  
  return password;
}