const socketIo = require('socket.io');

let io;

const initSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: "*", // allow all in dev
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log(`New client connected: ${socket.id}`);
    
    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const emitTrafficData = (data) => {
  if (io) {
    io.emit('trafficData', data);
  }
};

const emitAlert = (alert) => {
  if (io) {
    io.emit('newAlert', alert);
  }
};

module.exports = {
  initSocket,
  emitTrafficData,
  emitAlert
};
