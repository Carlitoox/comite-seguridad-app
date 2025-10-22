import express from 'express';
import {
  updateAgreement,
  getAgreements
} from '../controllers/agreementController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', getAgreements);
router.put('/:id', updateAgreement);

export default router;