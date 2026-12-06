const jwt = require('jsonwebtoken');
const User = require('../models/User');

const initSocket = (io) => {
  // Har Socket.IO connection ko JWT token se authenticate karein
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (!token) {
        return next(new Error('Authentication token required for socket'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('Socket user not found'));
      }

      socket.user = user;
      next();
    } catch (_err) {
      next(new Error('Invalid socket token'));
    }
  });

  io.on('connection', (socket) => {
    const userRoom = `user:${socket.user._id}`;
    const roleRoom = `role:${socket.user.role}`;

    socket.join(userRoom);
    socket.join(roleRoom);

    console.log(`Socket connected: ${socket.user.name} (${socket.user.role})`);

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.user.name}`);
    });
  });
};

module.exports = initSocket;