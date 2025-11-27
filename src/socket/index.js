import { Server } from 'socket.io';
import { verifyToken } from '../utils/jwt.js';
import { onlineUsers } from '../utils/memoryStore.js';
import publicChatHandler from './handlers/publicChat.js';
import privateChatHandler from './handlers/privateChat.js';
import groupChatHandler from './handlers/groupChat.js';
import webrtcSignalingHandler from './handlers/webrtcSignaling.js';

let io;

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication error: Token required'));
    }

    try {
      const decoded = verifyToken(token);
      socket.userId = decoded.userId;
      socket.username = decoded.username;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User ${socket.username} (${socket.userId}) connected with socket ${socket.id}`);

    // Track online users
    if (!onlineUsers.has(socket.userId)) {
      onlineUsers.set(socket.userId, []);
    }
    onlineUsers.get(socket.userId).push(socket.id);

    // Join user-specific room for private messages
    socket.join(`user:${socket.userId}`);

    // Join public room
    socket.join('public');

    // Broadcast user online status
    socket.broadcast.emit('user:online', {
      userId: socket.userId,
      username: socket.username
    });

    // Initialize handlers
    publicChatHandler(io, socket);
    privateChatHandler(io, socket);
    groupChatHandler(io, socket);
    webrtcSignalingHandler(io, socket);

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User ${socket.username} (${socket.userId}) disconnected`);

      // Remove socket from online users
      const userSockets = onlineUsers.get(socket.userId);
      if (userSockets) {
        const index = userSockets.indexOf(socket.id);
        if (index !== -1) {
          userSockets.splice(index, 1);
        }
        if (userSockets.length === 0) {
          onlineUsers.delete(socket.userId);
          // Broadcast user offline status
          socket.broadcast.emit('user:offline', {
            userId: socket.userId,
            username: socket.username
          });
        }
      }
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};