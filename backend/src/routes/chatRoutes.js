import { Router } from 'express';
import {
  getOrCreateChat,
  getMyChats,
  getMessages,
  sendMessage,
  markChatRead,
} from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getMyChats);
router.post('/', getOrCreateChat);
router.get('/:id/messages', getMessages);
router.post('/:id/messages', upload.single('attachment'), sendMessage);
router.patch('/:id/read', markChatRead);

export default router;
