import { addMessage, findGroupById } from '../../utils/memoryStore.js';

export default (io, socket) => {
  // Send message to group
  socket.on('group:message:send', (messageData) => {
    try {
      const { to: groupId, text, meta } = messageData;

      if (!groupId || !text) {
        return socket.emit('error', { message: 'Group ID and text are required' });
      }

      const group = findGroupById(groupId);
      if (!group) {
        return socket.emit('error', { message: 'Group not found' });
      }

      // Check if user is member of group
      if (!group.members.includes(socket.userId)) {
        return socket.emit('error', { message: 'Not a member of this group' });
      }

      const message = addMessage({
        from: socket.userId,
        to: groupId,
        toType: 'group',
        text,
        meta
      });

      // Send to all group members
      io.to(`group:${groupId}`).emit('group:message:new', message);

    } catch (error) {
      socket.emit('error', { message: 'Failed to send group message' });
    }
  });

  // Join group room
  socket.on('group:join', (groupId) => {
    const group = findGroupById(groupId);
    
    if (group && group.members.includes(socket.userId)) {
      socket.join(`group:${groupId}`);
      socket.emit('group:joined', { groupId, success: true });
    } else {
      socket.emit('error', { message: 'Cannot join group - not a member' });
    }
  });

  // Leave group room
  socket.on('group:leave', (groupId) => {
    socket.leave(`group:${groupId}`);
    socket.emit('group:left', { groupId, success: true });
  });

  // Group typing indicators
  socket.on('group:typing:start', (groupId) => {
    const group = findGroupById(groupId);
    if (group && group.members.includes(socket.userId)) {
      socket.to(`group:${groupId}`).emit('group:typing:start', {
        groupId,
        userId: socket.userId,
        username: socket.username
      });
    }
  });

  socket.on('group:typing:stop', (groupId) => {
    const group = findGroupById(groupId);
    if (group && group.members.includes(socket.userId)) {
      socket.to(`group:${groupId}`).emit('group:typing:stop', {
        groupId,
        userId: socket.userId
      });
    }
  });
};