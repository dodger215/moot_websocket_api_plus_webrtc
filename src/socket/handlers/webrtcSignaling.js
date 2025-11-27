import { calls, onlineUsers } from '../../utils/memoryStore.js';

export default (io, socket) => {
  // Initiate a call
  socket.on('call:initiate', (data) => {
    const { targetUserId, callType = 'video', metadata = {} } = data;

    if (!targetUserId) {
      return socket.emit('error', { message: 'Target user ID is required' });
    }

    // Check if target is online
    if (!onlineUsers.has(targetUserId)) {
      return socket.emit('call:failed', {
        reason: 'USER_OFFLINE',
        targetUserId
      });
    }

    const callId = `call_${Date.now()}_${socket.userId}`;
    
    // Store call information
    calls.set(callId, {
      id: callId,
      initiator: socket.userId,
      target: targetUserId,
      type: callType,
      participants: [socket.userId],
      metadata,
      createdAt: new Date().toISOString()
    });

    // Send call invitation to target
    io.to(`user:${targetUserId}`).emit('call:incoming', {
      callId,
      initiator: socket.userId,
      initiatorUsername: socket.username,
      callType,
      metadata
    });

    socket.emit('call:initiated', { callId });
  });

  // Accept a call
  socket.on('call:accept', (callId) => {
    const call = calls.get(callId);

    if (!call) {
      return socket.emit('error', { message: 'Call not found' });
    }

    if (call.target !== socket.userId) {
      return socket.emit('error', { message: 'Not authorized to accept this call' });
    }

    // Add user to participants
    call.participants.push(socket.userId);

    // Notify initiator that call was accepted
    io.to(`user:${call.initiator}`).emit('call:accepted', {
      callId,
      acceptor: socket.userId,
      acceptorUsername: socket.username
    });

    socket.emit('call:joined', { callId });
  });

  // Reject a call
  socket.on('call:reject', (callId) => {
    const call = calls.get(callId);

    if (call && call.target === socket.userId) {
      // Notify initiator
      io.to(`user:${call.initiator}`).emit('call:rejected', {
        callId,
        rejector: socket.userId
      });

      // Clean up call
      calls.delete(callId);
    }
  });

  // WebRTC signaling: offer
  socket.on('call:offer', (data) => {
    const { callId, offer } = data;
    const call = calls.get(callId);

    if (call && call.participants.includes(socket.userId)) {
      // Forward offer to other participants
      call.participants.forEach(participantId => {
        if (participantId !== socket.userId) {
          io.to(`user:${participantId}`).emit('call:offer', {
            callId,
            offer,
            from: socket.userId
          });
        }
      });
    }
  });

  // WebRTC signaling: answer
  socket.on('call:answer', (data) => {
    const { callId, answer } = data;
    const call = calls.get(callId);

    if (call && call.participants.includes(socket.userId)) {
      // Forward answer to other participants
      call.participants.forEach(participantId => {
        if (participantId !== socket.userId) {
          io.to(`user:${participantId}`).emit('call:answer', {
            callId,
            answer,
            from: socket.userId
          });
        }
      });
    }
  });

  // WebRTC signaling: ICE candidate
  socket.on('call:ice-candidate', (data) => {
    const { callId, candidate } = data;
    const call = calls.get(callId);

    if (call && call.participants.includes(socket.userId)) {
      // Forward ICE candidate to other participants
      call.participants.forEach(participantId => {
        if (participantId !== socket.userId) {
          io.to(`user:${participantId}`).emit('call:ice-candidate', {
            callId,
            candidate,
            from: socket.userId
          });
        }
      });
    }
  });

  // End a call
  socket.on('call:end', (callId) => {
    const call = calls.get(callId);

    if (call && call.participants.includes(socket.userId)) {
      // Notify all participants
      call.participants.forEach(participantId => {
        io.to(`user:${participantId}`).emit('call:ended', {
          callId,
          endedBy: socket.userId
        });
      });

      // Clean up call
      calls.delete(callId);
    }
  });
};