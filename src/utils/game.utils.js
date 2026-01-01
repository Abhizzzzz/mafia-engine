const { PlayerRole } = require('@prisma/client');

/**
 * Assign roles randomly to players
 * For 16-20 players:
 * - 4-5 Mafia
 * - 1 Doctor
 * - 1 Angel
 * - Rest are Villagers
 * 
 * @param {number} playerCount - Number of players
 * @returns {Array<PlayerRole>} Array of roles
 */
function assignRolesRandomly(playerCount) {
  const roles = [];
  
  // Calculate role distribution
  const mafiaCount = Math.floor(playerCount * 0.25); // ~25% mafia
  const doctorCount = 1;
  const angelCount = 1;
  const villagerCount = playerCount - mafiaCount - doctorCount - angelCount;

  // Add roles to array
  for (let i = 0; i < mafiaCount; i++) {
    roles.push(PlayerRole.MAFIA);
  }
  roles.push(PlayerRole.DOCTOR);
  roles.push(PlayerRole.ANGEL);
  for (let i = 0; i < villagerCount; i++) {
    roles.push(PlayerRole.VILLAGER);
  }

  // Shuffle array
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }

  return roles;
}

module.exports = {
  assignRolesRandomly
};

