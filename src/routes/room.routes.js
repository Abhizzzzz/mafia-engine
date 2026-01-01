const express = require('express');
const router = express.Router();
const roomController = require('../controllers/room.controller');

router.post('/', roomController.createRoom);
router.get('/:code', roomController.getRoomByCode);
router.post('/:code/join', roomController.joinRoom);

module.exports = router;

