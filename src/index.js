import { createServer } from 'http';
import app from './app.js';
import { initializeSocket } from './socket/index.js';
import { connectToDatabase } from './config/database.js';


const PORT = process.env.PORT || 3000;

const server = createServer(app);

// Initialize Socket.IO
initializeSocket(server);

await connectToDatabase();

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket API available at ws://localhost:${PORT}`);
  console.log(`HTTP API available at http://localhost:${PORT}/api`);
  console.log('NOTE: Server uses in-memory storage only - data will be lost on restart');
});

export default server;