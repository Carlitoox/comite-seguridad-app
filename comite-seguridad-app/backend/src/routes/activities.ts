import express from 'express';
import {
  createActivity,
  updateActivity,
  getActivities
} from '../controllers/activityController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', getActivities);
router.post('/', createActivity);
router.put('/:id', updateActivity);

export default router;