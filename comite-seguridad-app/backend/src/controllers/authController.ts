import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest, LoginResponse } from '../types';
import { generateTokens } from '../middleware/auth';
import { executeQuery } from '../utils/database';
import { v4 as uuidv4 } from 'uuid';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user by email
    const userResult = await executeQuery(
      'SELECT * FROM users WHERE email = @0',
      [email]
    );

    if (userResult.recordset.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = userResult.recordset[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate tokens
    const tokens = generateTokens(user);

    // Prepare response
    const response: LoginResponse = {
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        nombre_completo: user.nombre_completo,
        email: user.email,
        role: user.role,
        must_change_password: user.must_change_password
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long' });
    }

    // Get user current password hash
    const userResult = await executeQuery(
      'SELECT password_hash, must_change_password FROM users WHERE id = @0',
      [userId]
    );

    if (userResult.recordset.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.recordset[0];

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const saltRounds = 12;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password and reset must_change_password flag
    await executeQuery(
      'UPDATE users SET password_hash = @0, must_change_password = 0, updated_at = GETDATE() WHERE id = @1',
      [newPasswordHash, userId]
    );

    // Log the password change
    await executeQuery(
      `INSERT INTO audit_logs (id, user_id, action, target_table, target_id, details, created_at) 
       VALUES (@0, @1, @2, @3, @4, @5, GETDATE())`,
      [uuidv4(), userId, 'PASSWORD_CHANGE', 'users', userId, 'User changed their password']
    );

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token required' });
    }

    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken, 
      process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret'
    ) as any;

    // Get user data
    const userResult = await executeQuery(
      'SELECT id, email, role FROM users WHERE id = @0',
      [decoded.id]
    );

    if (userResult.recordset.length === 0) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    const user = userResult.recordset[0];
    const tokens = generateTokens(user);

    res.json({
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(403).json({ error: 'Invalid refresh token' });
  }
};