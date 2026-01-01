const RoomModel = require('../models/room.model');
const PlayerModel = require('../models/player.model');
const { generateRoomCode } = require('../utils/room.utils');

const createRoom = async (req, res, next) => {
  try {
    const { name, userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const code = generateRoomCode();
    const room = await RoomModel.create({
      code,
      name: name || `Room ${code}`,
      maxPlayers: 20,
      minPlayers: 16
    });

    // Add creator as first player
    const player = await PlayerModel.create({
      userId,
      roomId: room.id
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('room:created', {
        room: {
          ...room,
          players: [player]
        }
      });
    }

    res.status(201).json({
      ...room,
      players: [player]
    });
  } catch (error) {
    next(error);
  }
};

const getRoomByCode = async (req, res, next) => {
  try {
    const { code } = req.params;
    const room = await RoomModel.findByCode(code);

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    res.json(room);
  } catch (error) {
    next(error);
  }
};

const joinRoom = async (req, res, next) => {
  try {
    const { code } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const room = await RoomModel.findByCode(code);

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (room.players.length >= room.maxPlayers) {
      return res.status(400).json({ error: 'Room is full' });
    }

    if (room.status !== 'waiting') {
      return res.status(400).json({ error: 'Room is not accepting players' });
    }

    // Check if player already in room
    const existingPlayer = await PlayerModel.findByRoomAndUser(room.id, userId);
    if (existingPlayer) {
      return res.status(400).json({ error: 'Already in room' });
    }

    const player = await PlayerModel.create({
      userId,
      roomId: room.id
    });

    const updatedRoom = await RoomModel.findById(room.id);

    const io = req.app.get('io');
    if (io) {
      io.to(`room:${room.id}`).emit('player:joined', {
        player,
        room: updatedRoom
      });
    }

    res.status(201).json(player);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Already in room' });
    }
    next(error);
  }
};

module.exports = {
  createRoom,
  getRoomByCode,
  joinRoom
};

