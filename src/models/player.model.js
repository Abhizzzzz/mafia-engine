const { PrismaClient, PlayerStatus } = require('@prisma/client');
const prisma = new PrismaClient();

class PlayerModel {
  static async create(data) {
    return prisma.player.create({
      data,
      include: {
        user: true,
        room: true
      }
    });
  }

  static async findByRoomAndUser(roomId, userId) {
    return prisma.player.findUnique({
      where: {
        userId_roomId: {
          userId,
          roomId
        }
      },
      include: {
        user: true,
        room: true,
        game: true
      }
    });
  }

  static async findByRoom(roomId) {
    return prisma.player.findMany({
      where: { roomId },
      include: {
        user: true
      }
    });
  }

  static async updateStatus(playerId, status) {
    return prisma.player.update({
      where: { id: playerId },
      data: { status },
      include: {
        user: true
      }
    });
  }

  static async updateProtection(playerId, isProtected) {
    return prisma.player.update({
      where: { id: playerId },
      data: { isProtected },
      include: {
        user: true
      }
    });
  }

  static async assignToGame(playerId, gameId) {
    return prisma.player.update({
      where: { id: playerId },
      data: { gameId },
      include: {
        user: true
      }
    });
  }
}

module.exports = PlayerModel;

