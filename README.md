# Moot - Real-time Chat API Documentation

Moot is a real-time chat application with WebSocket and HTTP APIs, featuring user management, messaging, groups, and WebRTC calling capabilities.

## Table of Contents
- [Authentication](#authentication)
- [Users](#users)
- [Messages](#messages)
- [Groups](#groups)
- [WebSocket Events](#websocket-events)
- [WebRTC Signaling](#webrtc-signaling)

## Base URL
```
http://localhost:3000/api
```

## Authentication

### Register User
Creates a new user account.

**Endpoint:** `POST /auth/register`

**Request:**
```json
{
  "username": "dodger_ked"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1b671a64-40d5-491e-99b0-da01ff1f0001",
    "username": "dodger_ked",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Status Codes:**
- `201` - User created successfully
- `400` - Username is required or invalid format
- `409` - Username already taken

### Login User
Logs in a user (creates account if doesn't exist).

**Endpoint:** `POST /auth/login`

**Request:**
```json
{
  "username": "dodger_ked"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1b671a64-40d5-491e-99b0-da01ff1f0001",
    "username": "dodger_ked",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Verify Token
Verifies if a JWT token is valid.

**Endpoint:** `POST /auth/verify`

**Request:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "valid": true,
  "user": {
    "id": "1b671a64-40d5-491e-99b0-da01ff1f0001",
    "username": "dodger_ked"
  }
}
```

## Users

### Get All Users
Retrieves all registered users.

**Endpoint:** `GET /auth/users`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "users": [
    {
      "id": "1b671a64-40d5-491e-99b0-da01ff1f0001",
      "username": "dodger_ked",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "total": 1
}
```

### Get User by ID
Retrieves a specific user by their ID.

**Endpoint:** `GET /auth/users/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "username": "dodger_ked",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

### Get Current User Profile
Retrieves the authenticated user's profile.

**Endpoint:** `GET /auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "username": "dodger_ked",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

### Update User Profile
Updates the authenticated user's username.

**Endpoint:** `PUT /auth/me`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "username": "new_username"
}
```

**Response:**
```json
{
  "id": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "username": "new_username",
  "updatedAt": "2024-01-15T11:30:00.000Z"
}
```

### Search Users
Searches users by username.

**Endpoint:** `GET /auth/users/search/:username`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "users": [
    {
      "id": "1b671a64-40d5-491e-99b0-da01ff1f0001",
      "username": "dodger_ked",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "total": 1
}
```

## Messages

### Create Message
Sends a new message to a user, group, or public chat.

**Endpoint:** `POST /messages`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "clientId": "temp-uuid-123",
  "from": "user-id",
  "to": "user-id or group-id or 'public'",
  "toType": "user|group|public",
  "text": "testing 1, 2, 3!",
  "meta": {
    "replyTo": "message-id",
    "attachments": []
  }
}
```

**Response:**
```json
{
  "id": "msg_1_1705311000000",
  "clientId": "temp-uuid-123",
  "from": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "to": "1b671a64-40d5-491e-99b0-da01ff1f0002",
  "toType": "user",
  "text": "testing 1, 2, 3!",
  "meta": {
    "replyTo": "message-id",
    "attachments": []
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "version": 1,
  "deleted": false
}
```

### Get Messages
Retrieves messages with optional filtering.

**Endpoint:** `GET /messages`

**Query Parameters:**
- `from` (optional) - Filter by sender user ID
- `to` (optional) - Filter by recipient (user ID, group ID, or 'public')
- `toType` (optional) - Filter by message type: `user`, `group`, or `public`
- `since` (optional) - ISO timestamp to get messages after
- `limit` (optional) - Maximum number of messages to return (default: 50)

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "msg_1_1705311000000",
    "from": "1b671a64-40d5-491e-99b0-da01ff1f0001",
    "to": "1b671a64-40d5-491e-99b0-da01ff1f0002",
    "toType": "user",
    "text": "testing 1, 2, 3!",
    "meta": {},
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z",
    "version": 1,
    "deleted": false
  }
]
```

### Get Message by ID
Retrieves a specific message by ID.

**Endpoint:** `GET /messages/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "msg_1_1705311000000",
  "from": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "to": "1b671a64-40d5-491e-99b0-da01ff1f0002",
  "toType": "user",
  "text": "testing 1, 2, 3!",
  "meta": {},
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "version": 1,
  "deleted": false
}
```

### Update Message
Updates a message's content.

**Endpoint:** `PUT /messages/:id`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "text": "Updated message text",
  "meta": {
    "edited": true
  },
  "clientVersion": 1
}
```

**Response:**
```json
{
  "id": "msg_1_1705311000000",
  "from": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "to": "1b671a64-40d5-491e-99b0-da01ff1f0002",
  "toType": "user",
  "text": "Updated message text",
  "meta": {
    "edited": true
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T11:30:00.000Z",
  "version": 2,
  "deleted": false
}
```

### Delete Message
Soft-deletes a message.

**Endpoint:** `DELETE /messages/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "msg_1_1705311000000",
  "deleted": true
}
```

## Groups

### Create Group
Creates a new group chat.

**Endpoint:** `POST /groups`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Development Team",
  "creator": "user-id",
  "members": ["user-id-1", "user-id-2"],
  "metadata": {
    "description": "Team collaboration"
  }
}
```

**Response:**
```json
{
  "id": "grp_1_1705311000000",
  "name": "Development Team",
  "creator": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "members": ["1b671a64-40d5-491e-99b0-da01ff1f0001", "1b671a64-40d5-491e-99b0-da01ff1f0002"],
  "metadata": {
    "description": "Team collaboration"
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "deleted": false
}
```

### Get All Groups
Retrieves all groups, optionally filtered by user membership.

**Endpoint:** `GET /groups`

**Query Parameters:**
- `userId` (optional) - Filter groups where user is a member

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "grp_1_1705311000000",
    "name": "Development Team",
    "creator": "1b671a64-40d5-491e-99b0-da01ff1f0001",
    "members": ["1b671a64-40d5-491e-99b0-da01ff1f0001", "1b671a64-40d5-491e-99b0-da01ff1f0002"],
    "metadata": {
      "description": "Team collaboration"
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z",
    "deleted": false
  }
]
```

### Get Group by ID
Retrieves a specific group by ID.

**Endpoint:** `GET /groups/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "grp_1_1705311000000",
  "name": "Development Team",
  "creator": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "members": ["1b671a64-40d5-491e-99b0-da01ff1f0001", "1b671a64-40d5-491e-99b0-da01ff1f0002"],
  "metadata": {
    "description": "Team collaboration"
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "deleted": false
}
```

### Update Group
Updates group information.

**Endpoint:** `PUT /groups/:id`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Updated Group Name",
  "metadata": {
    "description": "Updated description"
  }
}
```

**Response:**
```json
{
  "id": "grp_1_1705311000000",
  "name": "Updated Group Name",
  "creator": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "members": ["1b671a64-40d5-491e-99b0-da01ff1f0001", "1b671a64-40d5-491e-99b0-da01ff1f0002"],
  "metadata": {
    "description": "Updated description"
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T11:30:00.000Z",
  "deleted": false
}
```

### Delete Group
Soft-deletes a group.

**Endpoint:** `DELETE /groups/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "grp_1_1705311000000",
  "deleted": true
}
```

### Add Group Member
Adds a user to a group.

**Endpoint:** `POST /groups/:id/members`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "userId": "user-id-to-add"
}
```

**Response:**
```json
{
  "id": "grp_1_1705311000000",
  "name": "Development Team",
  "creator": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "members": ["1b671a64-40d5-491e-99b0-da01ff1f0001", "1b671a64-40d5-491e-99b0-da01ff1f0002", "1b671a64-40d5-491e-99b0-da01ff1f0003"],
  "metadata": {
    "description": "Team collaboration"
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T11:30:00.000Z",
  "deleted": false
}
```

### Remove Group Member
Removes a user from a group.

**Endpoint:** `DELETE /groups/:id/members/:memberId`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "grp_1_1705311000000",
  "name": "Development Team",
  "creator": "1b671a64-40d5-491e-99b0-da01ff1f0001",
  "members": ["1b671a64-40d5-491e-99b0-da01ff1f0001", "1b671a64-40d5-491e-99b0-da01ff1f0002"],
  "metadata": {
    "description": "Team collaboration"
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T11:30:00.000Z",
  "deleted": false
}
```

## WebSocket Events

### Connection
Connect to the WebSocket server with authentication.

```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Authentication Events

**`connect`** - Successful connection
```javascript
socket.on('connect', () => {
  console.log('Connected to Moot server');
});
```

**`connect_error`** - Connection failed
```javascript
socket.on('connect_error', (error) => {
  console.error('Connection failed:', error.message);
});
```

### User Status Events

**`user:online`** - User came online
```javascript
socket.on('user:online', (user) => {
  console.log('User online:', user);
  // { userId: "user-id", username: "username" }
});
```

**`user:offline`** - User went offline
```javascript
socket.on('user:offline', (user) => {
  console.log('User offline:', user);
  // { userId: "user-id", username: "username" }
});
```

### Public Chat Events

**Send Public Message:**
```javascript
socket.emit('public:message:send', {
  text: "Hello everyone!",
  meta: {}
});
```

**Receive Public Message:**
```javascript
socket.on('public:message:new', (message) => {
  console.log('New public message:', message);
  // Full message object with id, from, text, etc.
});
```

**Join Public Chat:**
```javascript
socket.emit('public:join');
```

**Leave Public Chat:**
```javascript
socket.emit('public:leave');
```

### Private Chat Events

**Send Private Message:**
```javascript
socket.emit('private:message:send', {
  to: "target-user-id",
  text: "Hello privately!",
  meta: {}
});
```

**Receive Private Message:**
```javascript
socket.on('private:message:new', (message) => {
  console.log('New private message:', message);
});
```

**Typing Indicators:**
```javascript
// Start typing
socket.emit('private:typing:start', {
  to: "target-user-id"
});

// Stop typing
socket.emit('private:typing:stop', {
  to: "target-user-id"
});

// Receive typing events
socket.on('private:typing:start', (data) => {
  console.log(`${data.fromUsername} is typing...`);
});

socket.on('private:typing:stop', (data) => {
  console.log(`${data.fromUsername} stopped typing`);
});
```

### Group Chat Events

**Send Group Message:**
```javascript
socket.emit('group:message:send', {
  to: "group-id",
  text: "Hello group!",
  meta: {}
});
```

**Receive Group Message:**
```javascript
socket.on('group:message:new', (message) => {
  console.log('New group message:', message);
});
```

**Join Group Room:**
```javascript
socket.emit('group:join', 'group-id');
```

**Leave Group Room:**
```javascript
socket.emit('group:leave', 'group-id');
```

**Group Typing Indicators:**
```javascript
// Start typing in group
socket.emit('group:typing:start', 'group-id');

// Stop typing in group
socket.emit('group:typing:stop', 'group-id');

// Receive group typing events
socket.on('group:typing:start', (data) => {
  console.log(`${data.username} is typing in group ${data.groupId}`);
});

socket.on('group:typing:stop', (data) => {
  console.log(`${data.username} stopped typing in group ${data.groupId}`);
});
```

### CRUD Operation Events

**Message Created (from HTTP API):**
```javascript
socket.on('message:created', (message) => {
  console.log('Message created via HTTP:', message);
});
```

**Message Updated:**
```javascript
socket.on('message:updated', (message) => {
  console.log('Message updated:', message);
});
```

**Message Deleted:**
```javascript
socket.on('message:deleted', (data) => {
  console.log('Message deleted:', data.id);
});
```

**Group Created:**
```javascript
socket.on('group:created', (group) => {
  console.log('Group created:', group);
});
```

**Group Updated:**
```javascript
socket.on('group:updated', (group) => {
  console.log('Group updated:', group);
});
```

**Group Deleted:**
```javascript
socket.on('group:deleted', (data) => {
  console.log('Group deleted:', data.id);
});
```

**Group Members Changed:**
```javascript
socket.on('group:members:changed', (data) => {
  console.log(`User ${data.userId} ${data.action} in group ${data.groupId}`);
  console.log('Current members:', data.members);
});
```

## WebRTC Signaling

### Call Management

**Initiate Call:**
```javascript
socket.emit('call:initiate', {
  targetUserId: "user-id-to-call",
  callType: "video", // or "audio"
  metadata: {
    description: "Team meeting"
  }
});
```

**Receive Call Initiation:**
```javascript
socket.on('call:initiated', (data) => {
  console.log('Call initiated with ID:', data.callId);
});
```

**Incoming Call:**
```javascript
socket.on('call:incoming', (data) => {
  console.log('Incoming call from:', data.initiatorUsername);
  // data: { callId, initiator, initiatorUsername, callType, metadata }
});
```

**Accept Call:**
```javascript
socket.emit('call:accept', 'call-id');
```

**Call Accepted:**
```javascript
socket.on('call:accepted', (data) => {
  console.log('Call accepted by:', data.acceptorUsername);
  // Start WebRTC negotiation
});
```

**Reject Call:**
```javascript
socket.emit('call:reject', 'call-id');
```

**Call Rejected:**
```javascript
socket.on('call:rejected', (data) => {
  console.log('Call rejected by:', data.rejector);
});
```

**Join Call:**
```javascript
socket.on('call:joined', (data) => {
  console.log('Joined call:', data.callId);
});
```

**End Call:**
```javascript
socket.emit('call:end', 'call-id');
```

**Call Ended:**
```javascript
socket.on('call:ended', (data) => {
  console.log('Call ended by:', data.endedBy);
});
```

**Call Failed:**
```javascript
socket.on('call:failed', (data) => {
  console.log('Call failed:', data.reason);
  // reason: "USER_OFFLINE" or other error
});
```

### WebRTC Signaling Events

**Send Offer:**
```javascript
socket.emit('call:offer', {
  callId: 'call-id',
  offer: offer // RTCSessionDescription
});
```

**Receive Offer:**
```javascript
socket.on('call:offer', (data) => {
  console.log('Received offer from:', data.from);
  // data: { callId, offer, from }
  // Create answer and send back
});
```

**Send Answer:**
```javascript
socket.emit('call:answer', {
  callId: 'call-id',
  answer: answer // RTCSessionDescription
});
```

**Receive Answer:**
```javascript
socket.on('call:answer', (data) => {
  console.log('Received answer from:', data.from);
  // data: { callId, answer, from }
  // Set remote description
});
```

**Send ICE Candidate:**
```javascript
socket.emit('call:ice-candidate', {
  callId: 'call-id',
  candidate: candidate // RTCIceCandidate
});
```

**Receive ICE Candidate:**
```javascript
socket.on('call:ice-candidate', (data) => {
  console.log('Received ICE candidate from:', data.from);
  // data: { callId, candidate, from }
  // Add ICE candidate
});
```

## Error Handling

**Error Events:**
```javascript
socket.on('error', (error) => {
  console.error('Socket error:', error);
  // error: { message: "Error description" }
});
```

## Client Implementation Example

```javascript
class MootClient {
  constructor() {
    this.socket = null;
    this.token = null;
    this.userId = null;
  }

  async connect(authToken) {
    this.token = authToken;
    
    this.socket = io('http://localhost:3000', {
      auth: { token: authToken }
    });

    // Set up event listeners
    this.setupEventListeners();
    
    return new Promise((resolve, reject) => {
      this.socket.on('connect', resolve);
      this.socket.on('connect_error', reject);
    });
  }

  setupEventListeners() {
    // User status
    this.socket.on('user:online', this.handleUserOnline);
    this.socket.on('user:offline', this.handleUserOffline);
    
    // Messages
    this.socket.on('public:message:new', this.handlePublicMessage);
    this.socket.on('private:message:new', this.handlePrivateMessage);
    this.socket.on('group:message:new', this.handleGroupMessage);
    
    // WebRTC
    this.socket.on('call:incoming', this.handleIncomingCall);
    this.socket.on('call:offer', this.handleCallOffer);
    this.socket.on('call:answer', this.handleCallAnswer);
    this.socket.on('call:ice-candidate', this.handleICECandidate);
    
    // Errors
    this.socket.on('error', this.handleError);
  }

 
}
```

## Status Codes

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

### WebRTC Call Status
- `USER_OFFLINE` - Target user is not connected
- `CALL_BUSY` - User is already in a call
- `CALL_TIMEOUT` - Call wasn't answered in time

## Rate Limiting
- HTTP API: 100 requests per 15 minutes per IP
- WebSocket: No built-in rate limiting (implement client-side)

## Data Persistence
- **Users**: Stored in MongoDB (persistent)
- **Messages**: In-memory only (cleared on server restart)
- **Groups**: In-memory only (cleared on server restart)
- **Online Status**: In-memory only (real-time)

This documentation covers all available endpoints and WebSocket events for the Moot chat application.