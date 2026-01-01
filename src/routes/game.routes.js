const express = require('express');
const router = express.Router();
const gameController = require('../controllers/game.controller');

router.post('/:roomId/start', gameController.startGame);
router.post('/:gameId/phase', gameController.transitionPhase);
router.post('/:gameId/vote', gameController.submitVote);
router.get('/:gameId/votes', gameController.getVoteCounts);
router.get('/:gameId/player/:playerId', gameController.getPlayerState);

module.exports = router;

