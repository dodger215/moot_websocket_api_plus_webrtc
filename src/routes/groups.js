import express from 'express';
import {
  addGroup,
  findGroupById,
  findAllGroups,
  updateGroup,
  deleteGroup,
  addGroupMember,
  removeGroupMember
} from '../utils/memoryStore.js';
import { getIO } from '../socket/index.js';

const router = express.Router();

// Create a new group
router.post('/', (req, res) => {
  try {
    const { name, creator, members, metadata } = req.body;
    const user = req.user;

    if (!name || !creator) {
      return res.status(400).json({ 
        error: 'Name and creator are required' 
      });
    }

    // Verify user is the creator
    if (creator !== user.userId) {
      return res.status(403).json({ 
        error: 'Cannot create groups as another user' 
      });
    }

    const groupData = {
      name,
      creator,
      members: members || [creator], 
      metadata
    };

    const group = addGroup(groupData);

    // Emit socket event
    const io = getIO();
    io.emit('group:created', group);

    res.status(201).json(group);
  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({ error: 'Failed to create group' });
  }
});

// Get all groups (optionally filtered by user membership)
router.get('/', (req, res) => {
  try {
    const { userId } = req.query;
    const groups = findAllGroups(userId);
    res.json(groups);
  } catch (error) {
    console.error('Error fetching groups:', error);
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
});

// Get single group by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const group = findGroupById(id);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    res.json(group);
  } catch (error) {
    console.error('Error fetching group:', error);
    res.status(500).json({ error: 'Failed to fetch group' });
  }
});

// Update a group
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, metadata } = req.body;
    const user = req.user;

    const group = findGroupById(id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Verify user is group creator or member (simple auth - enhance for production)
    if (group.creator !== user.userId && !group.members.includes(user.userId)) {
      return res.status(403).json({ 
        error: 'Not authorized to update this group' 
      });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (metadata !== undefined) updateData.metadata = metadata;

    const updatedGroup = updateGroup(id, updateData);

    if (!updatedGroup) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Emit socket event
    const io = getIO();
    io.to(`group:${id}`).emit('group:updated', updatedGroup);

    res.json(updatedGroup);
  } catch (error) {
    console.error('Error updating group:', error);
    res.status(500).json({ error: 'Failed to update group' });
  }
});

// Delete a group (soft delete)
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const group = findGroupById(id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Verify user is group creator
    if (group.creator !== user.userId) {
      return res.status(403).json({ 
        error: 'Only group creator can delete the group' 
      });
    }

    const success = deleteGroup(id);

    if (!success) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Emit socket event
    const io = getIO();
    io.to(`group:${id}`).emit('group:deleted', { id, deleted: true });

    res.json({ id, deleted: true });
  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({ error: 'Failed to delete group' });
  }
});

// Add member to group
router.post('/:id/members', (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const user = req.user;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const group = findGroupById(id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Verify requesting user is group creator or member
    if (group.creator !== user.userId && !group.members.includes(user.userId)) {
      return res.status(403).json({ 
        error: 'Not authorized to add members to this group' 
      });
    }

    const updatedGroup = addGroupMember(id, userId);

    if (!updatedGroup) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Emit socket event
    const io = getIO();
    io.to(`group:${id}`).emit('group:members:changed', {
      groupId: id,
      action: 'added',
      userId,
      members: updatedGroup.members
    });

    res.json(updatedGroup);
  } catch (error) {
    console.error('Error adding group member:', error);
    res.status(500).json({ error: 'Failed to add group member' });
  }
});

// Remove member from group
router.delete('/:id/members/:memberId', (req, res) => {
  try {
    const { id, memberId } = req.params;
    const user = req.user;

    const group = findGroupById(id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Verify requesting user is group creator or the member themselves
    if (group.creator !== user.userId && user.userId !== memberId) {
      return res.status(403).json({ 
        error: 'Not authorized to remove members from this group' 
      });
    }

    const updatedGroup = removeGroupMember(id, memberId);

    if (!updatedGroup) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Emit socket event
    const io = getIO();
    io.to(`group:${id}`).emit('group:members:changed', {
      groupId: id,
      action: 'removed',
      userId: memberId,
      members: updatedGroup.members
    });

    res.json(updatedGroup);
  } catch (error) {
    console.error('Error removing group member:', error);
    res.status(500).json({ error: 'Failed to remove group member' });
  }
});

export default router;