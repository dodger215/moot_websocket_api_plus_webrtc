import { addMessage } from '../../utils/memoryStore.js';

export default (io, socket) => {
  // Send public message
  socket.on('public:message:send', (messageData) => {
    try {
      const message = addMessage({
        ...messageData,
        from: socket.userId,
        to: 'public',
        toType: 'public'
      });

      // Broadcast to all connected clients in public room
      io.to('public').emit('public:message:new', message);
    } catch (error) {
      socket.emit('error', { message: 'Failed to send public message' });
    }
  });

  // Join public chat (already joined in main connection)
  socket.on('public:join', () => {
    socket.join('public');
    socket.emit('public:joined', { success: true });
  });

  // Leave public chat
  socket.on('public:leave', () => {
    socket.leave('public');
    socket.emit('public:left', { success: true });
  });
};