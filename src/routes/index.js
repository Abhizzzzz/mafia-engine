const express = require('express');
const router = express.Router();

const userRoutes = require('./user.routes');
const roomRoutes = require('./room.routes');
const gameRoutes = require('./game.routes');

router.use('/users', userRoutes);
router.use('/rooms', roomRoutes);
router.use('/games', gameRoutes);

router.get('/', (req, res) => {
  res.json({ message: 'Mafia Game API is working' });
});

module.exports = router;

