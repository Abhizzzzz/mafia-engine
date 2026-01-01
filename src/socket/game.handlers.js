const GameModel = require('../models/game.model');
const RoomModel = require('../models/room.model');
const PlayerModel = require('../models/player.model');
const VoteModel = require('../models/vote.model');

/**
 * Set up Socket.IO game event handlers
 */
function setupGameHandlers(io) {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join room
    socket.on('room:join', async (data) => {
      const { roomId } = data;
      if (roomId) {
        socket.join(`room:${roomId}`);
        console.log(`Socket ${socket.id} joined room:${roomId}`);
      }
    });

    // Join game
    socket.on('game:join', async (data) => {
      const { gameId } = data;
      if (gameId) {
        socket.join(`game:${gameId}`);
        console.log(`Socket ${socket.id} joined game:${gameId}`);
      }
    });

    // Join player-specific room (for role assignments)
    socket.on('player:join', async (data) => {
      const { playerId } = data;
      if (playerId) {
        socket.join(`player:${playerId}`);
        console.log(`Socket ${socket.id} joined player:${playerId}`);
      }
    });

    // Handle vote submission via socket
    socket.on('vote:submit', async (data) => {
      try {
        const { gameId, voterId, targetId, phase, dayNumber } = data;

        const game = await GameModel.findById(gameId);
        if (!game) {
          socket.emit('error', { message: 'Game not found' });
          return;
        }

        const vote = await VoteModel.upsertVote({
          gameId: game.id,
          voterId,
          targetId,
          phase: phase || game.phase,
          dayNumber: dayNumber || game.dayNumber
        });

        // Emit to all in game room
        io.to(`game:${gameId}`).emit('vote:submitted', {
          vote,
          gameId: game.id
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Request vote counts
    socket.on('vote:request-counts', async (data) => {
      try {
        const { gameId, phase, dayNumber } = data;

        const game = await GameModel.findById(gameId);
        if (!game) {
          socket.emit('error', { message: 'Game not found' });
          return;
        }

        const voteData = await GameModel.getVoteCounts(
          game.id,
          phase || game.phase,
          dayNumber || game.dayNumber
        );

        socket.emit('vote:counts', {
          gameId: game.id,
          ...voteData
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Request player state
    socket.on('player:request-state', async (data) => {
      try {
        const { gameId, playerId } = data;

        const game = await GameModel.findById(gameId);
        if (!game) {
          socket.emit('error', { message: 'Game not found' });
          return;
        }

        const player = game.players.find(p => p.id === playerId);
        if (!player) {
          socket.emit('error', { message: 'Player not found' });
          return;
        }

        const alivePlayers = await GameModel.getAlivePlayers(game.id);

        socket.emit('player:state', {
          player: {
            id: player.id,
            role: player.role,
            status: player.status,
            isProtected: player.isProtected
          },
          game: {
            phase: game.phase,
            dayNumber: game.dayNumber
          },
          alivePlayers: alivePlayers.map(p => ({
            id: p.id,
            userId: p.userId,
            status: p.status,
            name: p.user.name
          }))
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
}

module.exports = setupGameHandlers;

