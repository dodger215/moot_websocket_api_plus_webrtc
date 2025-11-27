import { addMessage, onlineUsers } from '../../utils/memoryStore.js';

export default (io, socket) => {
  // Send private message to specific user
  socket.on('private:message:send', (messageData) => {
    try {
      const { to, text, meta } = messageData;

      if (!to || !text) {
        return socket.emit('error', { message: 'Recipient and text are required' });
      }

      const message = addMessage({
        from: socket.userId,
        to,
        toType: 'user',
        text,
        meta
      });

      // Send to sender
      socket.emit('private:message:new', message);

      // Send to recipient if online
      if (onlineUsers.has(to)) {
        io.to(`user:${to}`).emit('private:message:new', message);
      }

    } catch (error) {
      socket.emit('error', { message: 'Failed to send private message' });
    }
  });

  // Typing indicators
  socket.on('private:typing:start', ({ to }) => {
    if (onlineUsers.has(to)) {
      io.to(`user:${to}`).emit('private:typing:start', {
        from: socket.userId,
        fromUsername: socket.username
      });
    }
  });

  socket.on('private:typing:stop', ({ to }) => {
    if (onlineUsers.has(to)) {
      io.to(`user:${to}`).emit('private:typing:stop', {
        from: socket.userId
      });
    }
  });
};