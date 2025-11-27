// In-memory data stores
export const onlineUsers = new Map();     // userId -> [socketId, ...]
export const groups = new Map();          // groupId -> { id, name, members: [userId], metadata, createdAt, updatedAt }
export const messages = [];               // array of messages with versioning
export const calls = new Map();           // callId -> { participants: [], metadata }

// Helper functions for ID generation
let messageIdCounter = 1;
let groupIdCounter = 1;

export const generateMessageId = () => `msg_${messageIdCounter++}_${Date.now()}`;
export const generateGroupId = () => `grp_${groupIdCounter++}_${Date.now()}`;

// Online users tracking
export const addOnlineUser = (userId, socketId) => {
  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, []);
  }
  onlineUsers.get(userId).push(socketId);
};

export const removeOnlineUser = (userId, socketId) => {
  const userSockets = onlineUsers.get(userId);
  if (userSockets) {
    const index = userSockets.indexOf(socketId);
    if (index !== -1) {
      userSockets.splice(index, 1);
    }
    if (userSockets.length === 0) {
      onlineUsers.delete(userId);
    }
  }
};

export const isUserOnline = (userId) => {
  return onlineUsers.has(userId);
};

export const getOnlineUsers = () => {
  return Array.from(onlineUsers.keys());
};

// Message operations (remain in memory)
export const addMessage = (messageData) => {
  const message = {
    id: generateMessageId(),
    clientId: messageData.clientId,
    from: messageData.from,
    to: messageData.to,
    toType: messageData.toType,
    text: messageData.text,
    meta: messageData.meta || {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    deleted: false
  };
  
  messages.push(message);
  return message;
};

export const findMessageById = (id) => {
  return messages.find(msg => msg.id === id && !msg.deleted);
};

export const findMessages = (filters = {}) => {
  let filtered = messages.filter(msg => !msg.deleted);
  
  if (filters.from) {
    filtered = filtered.filter(msg => msg.from === filters.from);
  }
  
  if (filters.to) {
    filtered = filtered.filter(msg => msg.to === filters.to);
  }
  
  if (filters.toType) {
    filtered = filtered.filter(msg => msg.toType === filters.toType);
  }
  
  if (filters.since) {
    filtered = filtered.filter(msg => new Date(msg.createdAt) > new Date(filters.since));
  }
  
  if (filters.limit) {
    filtered = filtered.slice(-filters.limit);
  }
  
  return filtered;
};

export const updateMessage = (id, updateData, currentVersion) => {
  const messageIndex = messages.findIndex(msg => msg.id === id && !msg.deleted);
  
  if (messageIndex === -1) return null;
  
  const message = messages[messageIndex];
  
  // Version check for optimistic concurrency control
  if (currentVersion && message.version !== currentVersion) {
    throw new Error('Version conflict');
  }
  
  const updatedMessage = {
    ...message,
    text: updateData.text !== undefined ? updateData.text : message.text,
    meta: updateData.meta !== undefined ? updateData.meta : message.meta,
    updatedAt: new Date().toISOString(),
    version: message.version + 1
  };
  
  messages[messageIndex] = updatedMessage;
  return updatedMessage;
};

export const deleteMessage = (id) => {
  const messageIndex = messages.findIndex(msg => msg.id === id && !msg.deleted);
  
  if (messageIndex === -1) return false;
  
  messages[messageIndex].deleted = true;
  messages[messageIndex].updatedAt = new Date().toISOString();
  return true;
};

// Group operations (remain in memory)
export const addGroup = (groupData) => {
  const group = {
    id: generateGroupId(),
    name: groupData.name,
    creator: groupData.creator,
    members: groupData.members || [],
    metadata: groupData.metadata || {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    deleted: false
  };
  
  groups.set(group.id, group);
  return group;
};

export const findGroupById = (id) => {
  const group = groups.get(id);
  return group && !group.deleted ? group : null;
};

export const findAllGroups = (userId = null) => {
  const allGroups = Array.from(groups.values()).filter(group => !group.deleted);
  
  if (userId) {
    return allGroups.filter(group => group.members.includes(userId));
  }
  
  return allGroups;
};

export const updateGroup = (id, updateData) => {
  const group = groups.get(id);
  
  if (!group || group.deleted) return null;
  
  const updatedGroup = {
    ...group,
    name: updateData.name !== undefined ? updateData.name : group.name,
    metadata: updateData.metadata !== undefined ? updateData.metadata : group.metadata,
    updatedAt: new Date().toISOString()
  };
  
  groups.set(id, updatedGroup);
  return updatedGroup;
};

export const deleteGroup = (id) => {
  const group = groups.get(id);
  
  if (!group || group.deleted) return false;
  
  group.deleted = true;
  group.updatedAt = new Date().toISOString();
  return true;
};

export const addGroupMember = (groupId, userId) => {
  const group = groups.get(groupId);
  
  if (!group || group.deleted) return null;
  
  if (!group.members.includes(userId)) {
    group.members.push(userId);
    group.updatedAt = new Date().toISOString();
  }
  
  return group;
};

export const removeGroupMember = (groupId, userId) => {
  const group = groups.get(groupId);
  
  if (!group || group.deleted) return null;
  
  const memberIndex = group.members.indexOf(userId);
  if (memberIndex !== -1) {
    group.members.splice(memberIndex, 1);
    group.updatedAt = new Date().toISOString();
  }
  
  return group;
};