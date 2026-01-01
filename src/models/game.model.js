const { PrismaClient, GamePhase, PlayerStatus } = require('@prisma/client');
const prisma = new PrismaClient();

class GameModel {
  static async create(roomId) {
    return prisma.game.create({
      data: {
        roomId,
        phase: GamePhase.WAITING
      },
      include: {
        players: {
          include: {
            user: true
          }
        },
        votes: true
      }
    });
  }

  static async findById(id) {
    return prisma.game.findUnique({
      where: { id },
      include: {
        players: {
          include: {
            user: true
          }
        },
        votes: {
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
        }
      }
    });
  }

  static async findByRoomId(roomId) {
    return prisma.game.findUnique({
      where: { roomId },
      include: {
        players: {
          include: {
            user: true
          }
        },
        votes: {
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
        }
      }
    });
  }

  static async updatePhase(gameId, phase, dayNumber = null) {
    const updateData = { phase };
    if (dayNumber !== null) {
      updateData.dayNumber = dayNumber;
    }
    
    return prisma.game.update({
      where: { id: gameId },
      data: updateData,
      include: {
        players: {
          include: {
            user: true
          }
        }
      }
    });
  }

  static async assignRoles(gameId, roleAssignments) {
    // roleAssignments is an array of { playerId, role }
    const updates = roleAssignments.map(({ playerId, role }) =>
      prisma.player.update({
        where: { id: playerId },
        data: { role }
      })
    );

    await Promise.all(updates);

    return prisma.game.findUnique({
      where: { id: gameId },
      include: {
        players: {
          include: {
            user: true
          }
        }
      }
    });
  }

  static async getVoteCounts(gameId, phase, dayNumber) {
    const votes = await prisma.vote.findMany({
      where: {
        gameId,
        phase,
        dayNumber
      },
      include: {
        target: {
          include: {
            user: true
          }
        },
        voter: {
          include: {
            user: true
          }
        }
      }
    });

    // Count votes per target
    const voteCounts = {};
    votes.forEach(vote => {
      if (vote.targetId) {
        voteCounts[vote.targetId] = (voteCounts[vote.targetId] || 0) + 1;
      }
    });

    return {
      votes,
      counts: voteCounts,
      totalVotes: votes.length
    };
  }

  static async getAlivePlayers(gameId) {
    return prisma.player.findMany({
      where: {
        gameId,
        status: PlayerStatus.ALIVE
      },
      include: {
        user: true
      }
    });
  }
}

module.exports = GameModel;

