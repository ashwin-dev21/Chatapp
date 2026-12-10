import { Response } from 'express';
import { Message } from '../models/Message';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';

export const getChatHistoryAndStats = async (_req: AuthRequest, res: Response) => {
  try {
    const messages = await Message.find().sort({ createdAt: 1 }).limit(100);
    const totalChats = await Message.countDocuments();
    const totalUsers = await User.countDocuments();

    res.json({
      messages,
      stats: {
        totalChats,
        totalUsers,
      },
    });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};