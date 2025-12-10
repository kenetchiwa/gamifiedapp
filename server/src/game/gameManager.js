const { v4: uuidv4 } = require('uuid');

class GameManager {
  constructor() {
    this.games = new Map();
  }

  createGame(roomId, config = {}) {
    const game = {
      id: uuidv4(),
      roomId,
      startTime: new Date(),
      status: 'ongoing', // ongoing, discussion, voting, ended
      round: 1,
      maxRounds: config.maxRounds || 10,
      imposters: config.imposters || [],
      impostorCount: config.impostorCount || 1,
      tasks: config.tasks || [],
      completedTasks: 0,
      votes: {},
      actions: [],
      eliminations: [],
      config: {
        discussionTime: config.discussionTime || 15,
        votingTime: config.votingTime || 10,
        taskTime: config.taskTime || 45,
        gameMode: config.gameMode || 'standard' // standard, casual, custom
      }
    };

    this.games.set(roomId, game);
    return game;
  }

  getGame(roomId) {
    if (!this.games.has(roomId)) {
      throw new Error(`Game not found for room ${roomId}`);
    }
    return this.games.get(roomId);
  }

  getGameState(roomId) {
    const game = this.getGame(roomId);
    return {
      gameId: game.id,
      status: game.status,
      round: game.round,
      maxRounds: game.maxRounds,
      impostorCount: game.impostorCount,
      completedTasks: game.completedTasks,
      eliminations: game.eliminations,
      config: game.config
    };
  }

  recordAction(roomId, playerId, actionType, targetPlayerId, details) {
    const game = this.getGame(roomId);
    
    const action = {
      id: uuidv4(),
      playerId,
      actionType, // 'completeTask', 'report', 'kill', 'vent', 'sabotage', etc.
      targetPlayerId,
      details,
      timestamp: new Date(),
      round: game.round
    };

    game.actions.push(action);

    // Process action based on type
    if (actionType === 'completeTask') {
      game.completedTasks++;
    }

    return action;
  }

  recordVote(roomId, voterId, votedPlayerId) {
    const game = this.getGame(roomId);
    game.votes[voterId] = votedPlayerId;
  }

  getVotes(roomId) {
    const game = this.getGame(roomId);
    return game.votes;
  }

  tallyvotes(roomId) {
    const game = this.getGame(roomId);
    const votes = game.votes;

    if (Object.keys(votes).length === 0) return null;

    // Count votes for each player
    const voteCount = {};
    Object.values(votes).forEach(votedId => {
      voteCount[votedId] = (voteCount[votedId] || 0) + 1;
    });

    // Find most voted player
    let eliminatedId = null;
    let maxVotes = 0;
    for (const [playerId, count] of Object.entries(voteCount)) {
      if (count > maxVotes) {
        maxVotes = count;
        eliminatedId = playerId;
      }
    }

    if (eliminatedId) {
      game.eliminations.push({
        playerId: eliminatedId,
        round: game.round,
        method: 'voting',
        timestamp: new Date()
      });
    }

    // Reset votes for next round
    game.votes = {};
    game.round++;

    return eliminatedId;
  }

  checkWinCondition(roomId, activePlayers) {
    const game = this.getGame(roomId);

    // Count active imposters vs crewmates
    let impostorCount = 0;
    let crewmateCount = 0;

    activePlayers.forEach(player => {
      if (game.imposters.includes(player.id)) {
        impostorCount++;
      } else {
        crewmateCount++;
      }
    });

    // Imposters win if they equal or outnumber crewmates
    if (impostorCount >= crewmateCount) {
      return { winner: 'imposters', reason: 'imposters_outnumber' };
    }

    // Crewmates win if all tasks completed
    if (game.completedTasks >= game.tasks.length) {
      return { winner: 'crewmates', reason: 'all_tasks_completed' };
    }

    // Crewmates win if all imposters eliminated
    if (impostorCount === 0) {
      return { winner: 'crewmates', reason: 'all_imposters_eliminated' };
    }

    return null;
  }

  assignRoles(roomId, players, impostorCount) {
    const game = this.getGame(roomId);
    const shuffled = [...players].sort(() => Math.random() - 0.5);
    
    game.imposters = shuffled.slice(0, impostorCount).map(p => p.id);
    
    return {
      imposters: game.imposters,
      crewmates: shuffled.slice(impostorCount).map(p => p.id)
    };
  }

  endGame(roomId, winData) {
    const game = this.getGame(roomId);
    game.status = 'ended';
    game.endTime = new Date();
    game.winData = winData;
  }
}

module.exports = new GameManager();
