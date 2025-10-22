import express from 'express';
import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  resetUserPassword
} from '../controllers/userController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Only ADMIN can access user management
router.post('/', requireRole(['ADMIN']), createUser);
router.get('/', requireRole(['ADMIN']), getUsers);
router.get('/:id', requireRole(['ADMIN']), getUserById);
router.put('/:id', requireRole(['ADMIN']), updateUser);
router.delete('/:id', requireRole(['ADMIN']), deleteUser);
router.post('/:id/reset-password', requireRole(['ADMIN']), resetUserPassword);

export default router;