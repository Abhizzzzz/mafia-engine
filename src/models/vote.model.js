const { PrismaClient, GamePhase } = require('@prisma/client');
const prisma = new PrismaClient();

class VoteModel {
  static async create(data) {
    return prisma.vote.create({
      data,
      include: {
        voter: {
          include: {
            user: true
          }
        },
        target: {
          include: {
            user: true
          }
        }
      }
    });
  }

  static async upsertVote(data) {
    return prisma.vote.upsert({
      where: {
        gameId_voterId_phase_dayNumber: {
          gameId: data.gameId,
          voterId: data.voterId,
          phase: data.phase,
          dayNumber: data.dayNumber
        }
      },
      update: {
        targetId: data.targetId
      },
      create: data,
      include: {
        voter: {
          include: {
            user: true
          }
        },
        target: {
          include: {
            user: true
          }
        }
      }
    });
  }

  static async getVotesByGameAndPhase(gameId, phase, dayNumber) {
    return prisma.vote.findMany({
      where: {
        gameId,
        phase,
        dayNumber
      },
      include: {
        voter: {
          include: {
            user: true
          }
        },
        target: {
          include: {
            user: true
          }
        }
      }
    });
  }
}

module.exports = VoteModel;

