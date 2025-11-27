/**
 * Reconciles a client-generated temporary ID with server-assigned ID
 * @param {string} clientId - The temporary client ID
 * @param {Object} serverMessage - The server response with assigned ID
 * @returns {Object} Reconciliation result
 */
export const reconcileClientId = (clientId, serverMessage) => {
  return {
    clientId,
    serverId: serverMessage.id,
    reconciledAt: new Date().toISOString(),
    version: serverMessage.version
  };
};

/**
 * Validates if a client can update a message based on version
 * @param {number} clientVersion - The version the client last knew about
 * @param {number} serverVersion - The current version on server
 * @returns {boolean} True if update is allowed
 */
export const validateVersion = (clientVersion, serverVersion) => {
  return clientVersion === serverVersion;
};

/**
 * Generates a conflict resolution payload when versions don't match
 * @param {Object} clientData - Client's attempted update
 * @param {Object} serverData - Current server state
 * @returns {Object} Conflict information
 */
export const generateConflictPayload = (clientData, serverData) => {
  return {
    conflict: true,
    clientVersion: clientData.clientVersion,
    serverVersion: serverData.version,
    serverData: serverData,
    timestamp: new Date().toISOString()
  };
};

/**
 * Helper to determine sync actions needed for client
 * @param {Array} localMessages - Messages from client's local DB
 * @param {Array} serverMessages - Messages from server
 * @returns {Object} Sync operations needed
 */
export const calculateSyncOperations = (localMessages, serverMessages) => {
  const operations = {
    create: [],    // Messages to send to server
    update: [],    // Messages to update on server
    delete: [],    // Messages to delete on server
    reconcile: []  // Messages where clientId needs serverId
  };

  const serverMap = new Map(serverMessages.map(msg => [msg.id, msg]));
  const serverClientMap = new Map(serverMessages.filter(msg => msg.clientId).map(msg => [msg.clientId, msg]));

  localMessages.forEach(localMsg => {
    // If message has only clientId (pending sync)
    if (localMsg.clientId && !localMsg.id) {
      const serverMsg = serverClientMap.get(localMsg.clientId);
      if (serverMsg) {
        // Server has this message, need to reconcile
        operations.reconcile.push({
          clientId: localMsg.clientId,
          serverId: serverMsg.id,
          localVersion: localMsg.version,
          serverVersion: serverMsg.version
        });
      } else {
        // Server doesn't have this message, need to create
        operations.create.push(localMsg);
      }
    }
    // If message has server ID but versions differ
    else if (localMsg.id && serverMap.has(localMsg.id)) {
      const serverMsg = serverMap.get(localMsg.id);
      if (localMsg.version !== serverMsg.version) {
        // Version conflict - in production, implement proper conflict resolution
        operations.update.push({
          local: localMsg,
          server: serverMsg
        });
      }
    }
  });

  return operations;
};