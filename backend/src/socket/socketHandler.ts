import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Message } from '../models/Message';

interface AuthenticatedSocket extends Socket {
  user?: {
    id: string;
    username: string;
  };
}

export const initializeSocket = (io: Server) => {
  // Socket Authentication Middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication error: Token missing'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string };
      const user = await User.findById(decoded.id).select('username');
      if (!user) return next(new Error('Authentication error: User not found'));

      socket.user = { id: user._id.toString(), username: user.username };
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', async (socket: AuthenticatedSocket) => {
    const username = socket.user?.username || 'Anonymous';
    console.log(`User connected: ${username} (${socket.id})`);

    // Broadcast user join event
    const totalUsers = await User.countDocuments();
    const totalChats = await Message.countDocuments();

    io.emit('user_join', {
      username,
      message: `${username} joined the chat`,
      timestamp: new Date(),
      stats: { totalUsers, totalChats },
    });

    // Listen for incoming chat messages
    socket.on('send_message', async (data: { content: string }) => {
      if (!data.content?.trim() || !socket.user) return;

      try {
        // Save message to MongoDB
        const savedMessage = await Message.create({
          sender: socket.user.id,
          senderName: socket.user.username,
          content: data.content.trim(),
        });

        const updatedTotalChats = await Message.countDocuments();
        const updatedTotalUsers = await User.countDocuments();

        // Emit message and updated counts to all connected clients
        io.emit('receive_message', {
          message: savedMessage,
          stats: {
            totalChats: updatedTotalChats,
            totalUsers: updatedTotalUsers,
          },
        });
      } catch (error) {
        console.error('Error saving message:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${username}`);
      socket.broadcast.emit('user_leave', {
        username,
        message: `${username} disconnected`,
        timestamp: new Date(),
      });
    });
  });
};