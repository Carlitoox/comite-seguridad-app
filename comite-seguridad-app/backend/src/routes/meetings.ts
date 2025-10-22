import express from 'express';
import {
  createMeeting,
  getMeetings,
  getMeetingById,
  updateMeeting
} from '../controllers/meetingController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', createMeeting);
router.get('/', getMeetings);
router.get('/:id', getMeetingById);
router.put('/:id', updateMeeting);

export default router;