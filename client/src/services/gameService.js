import io from 'socket.io-client';
import axios from 'axios';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class GameService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.currentRoom = null;
    this.currentPlayer = null;
    this.listenersSetup = false; // Track if listeners are already set up
  }

  connect() {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(SOCKET_URL, {
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5
        });

        this.socket.on('connect', () => {
          this.connected = true;
          console.log('Connected to server');
          resolve();
        });

        this.socket.on('error', (error) => {
          console.error('Socket error:', error);
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.connected = false;
    }
  }

  // Authentication
  async register(username, password, email) {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, {
        username,
        password,
        email
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      if (error.response?.data) {
        throw error.response.data;
      }
      throw new Error(error.message || 'Registration failed');
    }
  }

  async login(username, password) {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        username,
        password
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      if (error.response?.data) {
        throw error.response.data;
      }
      throw new Error(error.message || 'Login failed');
    }
  }

  async quickJoin(username) {
    try {
      const response = await axios.post(`${API_URL}/auth/quick-join`, {
        username
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      if (error.response?.data) {
        throw error.response.data;
      }
      throw new Error(error.message || 'Quick join failed');
    }
  }

  // Room and Game Management
  joinRoom(roomId, playerName, token) {
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('Socket not connected'));
        return;
      }

      this.socket.emit('join-room', { roomId, playerName, token }, (response) => {
        if (response?.error) {
          reject(new Error(response.error));
        } else {
          this.currentRoom = roomId;
          this.currentPlayer = playerName;
          resolve(response);
        }
      });
    });
  }

  startGame(roomId, gameConfig) {
    this.socket.emit('start-game', { roomId, gameConfig });
  }

  leaveRoom(roomId) {
    this.socket.emit('leave-room', { roomId });
    this.currentRoom = null;
  }

  // Game Actions
  completeTask(roomId, taskId) {
    this.socket.emit('player-action', {
      roomId,
      actionType: 'completeTask',
      targetPlayerId: null,
      details: { taskId }
    });
  }

  reportPlayer(roomId, targetPlayerId) {
    this.socket.emit('player-action', {
      roomId,
      actionType: 'report',
      targetPlayerId,
      details: {}
    });
  }

  vote(roomId, votedPlayerId) {
    this.socket.emit('vote', {
      roomId,
      votedPlayerId
    });
  }

  sendMessage(roomId, message, playerName) {
    this.socket.emit('send-message', {
      roomId,
      message,
      playerName
    });
  }

  // Event Listeners
  onPlayerJoined(callback) {
    if (this.socket) {
      this.socket.on('player-joined', callback);
    }
  }

  onGameStarted(callback) {
    if (this.socket) {
      this.socket.on('game-started', callback);
    }
  }

  onPlayerLeft(callback) {
    if (this.socket) {
      this.socket.on('player-left', callback);
    }
  }

  onVoteRecorded(callback) {
    if (this.socket) {
      this.socket.on('vote-recorded', callback);
    }
  }

  onVotingComplete(callback) {
    if (this.socket) {
      this.socket.on('voting-complete', callback);
    }
  }

  onActionRecorded(callback) {
    if (this.socket) {
      this.socket.on('action-recorded', callback);
    }
  }

  onMessageReceived(callback) {
    if (this.socket) {
      this.socket.on('message-received', callback);
    }
  }

  onError(callback) {
    if (this.socket) {
      this.socket.on('error', callback);
    }
  }

  offEvent(eventName, callback) {
    if (this.socket) {
      this.socket.off(eventName, callback);
    }
  }
}

export default new GameService();
