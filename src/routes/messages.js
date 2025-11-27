import express from 'express';
import { 
  addMessage, 
  findMessageById, 
  findMessages, 
  updateMessage, 
  deleteMessage 
} from '../utils/memoryStore.js';
import { getIO } from '../socket/index.js';

const router = express.Router();

// Create a new message
router.post('/', (req, res) => {
  try {
    const { clientId, from, to, toType, text, meta } = req.body;
    const user = req.user;

    // Validate required fields
    if (!from || !to || !toType || !text) {
      return res.status(400).json({ 
        error: 'Missing required fields: from, to, toType, text' 
      });
    }

    // Validate toType
    if (!['user', 'group', 'public'].includes(toType)) {
      return res.status(400).json({ 
        error: 'toType must be one of: user, group, public' 
      });
    }

    // Verify user is the sender
    if (from !== user.userId) {
      return res.status(403).json({ 
        error: 'Cannot send messages as another user' 
      });
    }

    const messageData = {
      clientId,
      from,
      to,
      toType,
      text,
      meta
    };

    const message = addMessage(messageData);

    const io = getIO();
    
    switch (toType) {
      case 'public':
        io.emit('message:created', message);
        break;
      case 'group':
        io.to(`group:${to}`).emit('message:created', message);
        break;
      case 'user':
        // Send to both sender and receiver
        io.to(`user:${from}`).emit('message:created', message);
        io.to(`user:${to}`).emit('message:created', message);
        break;
    }

    res.status(201).json(message);
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ error: 'Failed to create message' });
  }
});

// Get messages with optional filters
router.get('/', (req, res) => {
  try {
    const { from, to, toType, since, limit } = req.query;
    
    const filters = {};
    if (from) filters.from = from;
    if (to) filters.to = to;
    if (toType) filters.toType = toType;
    if (since) filters.since = since;
    if (limit) filters.limit = parseInt(limit);

    const messages = findMessages(filters);
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Get single message by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const message = findMessageById(id);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    res.json(message);
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(500).json({ error: 'Failed to fetch message' });
  }
});

// Update a message
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { text, meta, clientVersion } = req.body;
    const user = req.user;

    const message = findMessageById(id);
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Verify user is the message author
    if (message.from !== user.userId) {
      return res.status(403).json({ 
        error: 'Cannot update messages from other users' 
      });
    }

    // Validate update data
    if (text === undefined && meta === undefined) {
      return res.status(400).json({ 
        error: 'Must provide text or meta to update' 
      });
    }

    const updateData = {};
    if (text !== undefined) updateData.text = text;
    if (meta !== undefined) updateData.meta = meta;

    const updatedMessage = updateMessage(id, updateData, clientVersion);

    if (!updatedMessage) {
      return res.status(404).json({ error: 'Message not found or version conflict' });
    }

    // Emit socket event
    const io = getIO();
    switch (updatedMessage.toType) {
      case 'public':
        io.emit('message:updated', updatedMessage);
        break;
      case 'group':
        io.to(`group:${updatedMessage.to}`).emit('message:updated', updatedMessage);
        break;
      case 'user':
        io.to(`user:${updatedMessage.from}`).emit('message:updated', updatedMessage);
        io.to(`user:${updatedMessage.to}`).emit('message:updated', updatedMessage);
        break;
    }

    res.json(updatedMessage);
  } catch (error) {
    console.error('Error updating message:', error);
    if (error.message === 'Version conflict') {
      return res.status(409).json({ 
        error: 'Version conflict - message was modified by another client' 
      });
    }
    res.status(500).json({ error: 'Failed to update message' });
  }
});

// Delete a message (soft delete)
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const message = findMessageById(id);
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Verify user is the message author
    if (message.from !== user.userId) {
      return res.status(403).json({ 
        error: 'Cannot delete messages from other users' 
      });
    }

    const success = deleteMessage(id);

    if (!success) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Emit socket event
    const io = getIO();
    switch (message.toType) {
      case 'public':
        io.emit('message:deleted', { id, deleted: true });
        break;
      case 'group':
        io.to(`group:${message.to}`).emit('message:deleted', { id, deleted: true });
        break;
      case 'user':
        io.to(`user:${message.from}`).emit('message:deleted', { id, deleted: true });
        io.to(`user:${message.to}`).emit('message:deleted', { id, deleted: true });
        break;
    }

    res.json({ id, deleted: true });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

export default router;