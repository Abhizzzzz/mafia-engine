const GameModel = require('../models/game.model');
const RoomModel = require('../models/room.model');
const PlayerModel = require('../models/player.model');
const VoteModel = require('../models/vote.model');
const { assignRolesRandomly } = require('../utils/game.utils');
const { GamePhase, PlayerStatus } = require('@prisma/client');

const startGame = async (req, res, next) => {
  try {
    const { roomId } = req.params;

    const room = await RoomModel.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (room.players.length < room.minPlayers) {
      return res.status(400).json({ 
        error: `Need at least ${room.minPlayers} players to start` 
      });
    }

    if (room.status !== 'waiting') {
      return res.status(400).json({ error: 'Game already started' });
    }

    // Create game
    const game = await GameModel.create(roomId);

    // Assign all players to game
    const playerUpdates = room.players.map(player =>
      PlayerModel.assignToGame(player.id, game.id)
    );
    await Promise.all(playerUpdates);

    // Assign roles randomly
    const roleAssignments = assignRolesRandomly(room.players.length);
    const playersWithRoles = await GameModel.assignRoles(
      game.id,
      room.players.map((player, index) => ({
        playerId: player.id,
        role: roleAssignments[index]
      }))
    );

    // Update room status
    await RoomModel.update(roomId, { status: 'in_progress' });

    // Update game phase to DAY
    const updatedGame = await GameModel.updatePhase(game.id, GamePhase.DAY, 1);

    const io = req.app.get('io');
    if (io) {
      // Emit role assignment (only to respective players)
      playersWithRoles.players.forEach(player => {
        io.to(`player:${player.id}`).emit('role:assigned', {
          playerId: player.id,
          role: player.role,
          gameId: game.id
        });
      });

      // Emit game started to all in room
      io.to(`room:${roomId}`).emit('game:started', {
        game: updatedGame,
        phase: GamePhase.DAY,
        dayNumber: 1
      });
    }

    res.json({
      game: updatedGame,
      message: 'Game started'
    });
  } catch (error) {
    next(error);
  }
};

const transitionPhase = async (req, res, next) => {
  try {
    const { gameId } = req.params;
    const { phase, dayNumber } = req.body;

    if (!Object.values(GamePhase).includes(phase)) {
      return res.status(400).json({ error: 'Invalid phase' });
    }

    const game = await GameModel.findById(gameId);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const updatedGame = await GameModel.updatePhase(
      game.id,
      phase,
      dayNumber || game.dayNumber
    );

    const io = req.app.get('io');
    if (io) {
      io.to(`game:${gameId}`).emit('phase:transitioned', {
        gameId: game.id,
        phase: updatedGame.phase,
        dayNumber: updatedGame.dayNumber
      });
    }

    res.json(updatedGame);
  } catch (error) {
    next(error);
  }
};

const submitVote = async (req, res, next) => {
  try {
    const { gameId } = req.params;
    const { voterId, targetId, phase, dayNumber } = req.body;

    const game = await GameModel.findById(gameId);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const vote = await VoteModel.upsertVote({
      gameId: game.id,
      voterId,
      targetId,
      phase: phase || game.phase,
      dayNumber: dayNumber || game.dayNumber
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`game:${gameId}`).emit('vote:submitted', {
        vote,
        gameId: game.id
      });
    }

    res.json(vote);
  } catch (error) {
    next(error);
  }
};

const getVoteCounts = async (req, res, next) => {
  try {
    const { gameId } = req.params;
    const { phase, dayNumber } = req.query;

    const game = await GameModel.findById(gameId);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const voteData = await GameModel.getVoteCounts(
      game.id,
      phase || game.phase,
      parseInt(dayNumber) || game.dayNumber
    );

    const io = req.app.get('io');
    if (io) {
      io.to(`game:${gameId}`).emit('vote:counts', {
        gameId: game.id,
        ...voteData
      });
    }

    res.json(voteData);
  } catch (error) {
    next(error);
  }
};

const getPlayerState = async (req, res, next) => {
  try {
    const { gameId, playerId } = req.params;

    const game = await GameModel.findById(gameId);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const player = game.players.find(p => p.id === playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found in game' });
    }

    const alivePlayers = await GameModel.getAlivePlayers(game.id);

    res.json({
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
    next(error);
  }
};

module.exports = {
  startGame,
  transitionPhase,
  submitVote,
  getVoteCounts,
  getPlayerState
};

