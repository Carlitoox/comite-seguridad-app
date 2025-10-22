import express from 'express';
import { login, changePassword, refreshToken } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.post('/login', login);
router.post('/change-password', authenticateToken, changePassword);
router.post('/refresh-token', refreshToken);

export default router;