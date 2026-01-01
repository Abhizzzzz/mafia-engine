const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class RoomModel {
  static async create(data) {
    return prisma.room.create({
      data,
      include: {
        players: {
          include: {
            user: true
          }
        }
      }
    });
  }

  static async findByCode(code) {
    return prisma.room.findUnique({
      where: { code },
      include: {
        players: {
          include: {
            user: true
          }
        },
        game: {
          include: {
            players: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });
  }

  static async findById(id) {
    return prisma.room.findUnique({
      where: { id },
      include: {
        players: {
          include: {
            user: true
          }
        },
        game: {
          include: {
            players: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });
  }

  static async update(id, data) {
    return prisma.room.update({
      where: { id },
      data,
      include: {
        players: {
          include: {
            user: true
          }
        }
      }
    });
  }

  static async delete(id) {
    return prisma.room.delete({
      where: { id }
    });
  }
}

module.exports = RoomModel;

