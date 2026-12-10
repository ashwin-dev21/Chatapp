import { Router } from 'express';
import { getChatHistoryAndStats } from '../controllers/chatController';
import { protect } from '../middleware/authMiddleware';

const router = Router();
router.get('/', protect, getChatHistoryAndStats);

export default router;