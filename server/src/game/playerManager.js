class PlayerManager {
  constructor() {
    this.players = new Map();
    this.rooms = new Map();
  }

  createPlayer(socketId, name) {
    if (!name || name.trim() === '') {
      throw new Error('Player name cannot be empty');
    }

    const player = {
      id: socketId,
      name: name.trim(),
      role: null, // 'imposter' or 'crewmate'
      alive: true,
      tasks: [],
      completedTasks: [],
      joinedAt: new Date(),
      stats: {
        gamesPlayed: 0,
        wins: 0,
        impostorWins: 0,
        crewmateWins: 0
      }
    };

    this.players.set(socketId, player);
    return player;
  }

  getPlayer(playerId) {
    return this.players.get(playerId);
  }

  addPlayerToRoom(roomId, player) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, []);
    }

    const room = this.rooms.get(roomId);
    if (room.find(p => p.id === player.id)) {
      throw new Error('Player already in room');
    }

    room.push(player);
  }

  removePlayerFromRoom(roomId, playerId) {
    if (!this.rooms.has(roomId)) return;

    const room = this.rooms.get(roomId);
    const index = room.findIndex(p => p.id === playerId);
    if (index !== -1) {
      room.splice(index, 1);
    }

    // Delete room if empty
    if (room.length === 0) {
      this.rooms.delete(roomId);
    }
  }

  getRoomPlayers(roomId) {
    return this.rooms.get(roomId) || [];
  }

  removePlayer(playerId) {
    this.players.delete(playerId);

    // Remove from all rooms
    this.rooms.forEach((room, roomId) => {
      this.removePlayerFromRoom(roomId, playerId);
    });
  }

  assignRoleToPlayer(playerId, role) {
    const player = this.players.get(playerId);
    if (player) {
      player.role = role;
    }
  }

  eliminatePlayer(playerId) {
    const player = this.players.get(playerId);
    if (player) {
      player.alive = false;
    }
  }

  getAlivePlayersInRoom(roomId) {
    return this.getRoomPlayers(roomId).filter(p => p.alive);
  }

  assignTaskToPlayer(playerId, task) {
    const player = this.players.get(playerId);
    if (player) {
      player.tasks.push(task);
    }
  }

  completeTaskForPlayer(playerId, taskId) {
    const player = this.players.get(playerId);
    if (player) {
      player.completedTasks.push(taskId);
    }
  }

  getRoomSize(roomId) {
    return this.getRoomPlayers(roomId).length;
  }
}

module.exports = new PlayerManager();
