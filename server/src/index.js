const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const gameManager = require('./game/gameManager');
const authMiddleware = require('./auth/authMiddleware');
const playerManager = require('./game/playerManager');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./auth/routes');
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`New client connected: ${socket.id}`);

  // Player joins a room
  socket.on('join-room', (data, callback) => {
    const { roomId, playerName, token } = data;
    
    try {
      const player = playerManager.createPlayer(socket.id, playerName);
      playerManager.addPlayerToRoom(roomId, player);
      
      socket.join(roomId);
      
      const roomPlayers = playerManager.getRoomPlayers(roomId);
      
      // Send response back to the joining player
      if (callback) {
        callback({
          success: true,
          players: roomPlayers,
          message: `Successfully joined room ${roomId}`
        });
      }
      
      // Notify all players in room
      io.to(roomId).emit('player-joined', {
        players: roomPlayers,
        message: `${playerName} joined the game`
      });
      
      console.log(`${playerName} joined room ${roomId}. Total players: ${roomPlayers.length}`);
    } catch (error) {
      if (callback) {
        callback({ error: error.message });
      } else {
        socket.emit('error', { message: error.message });
      }
    }
  });

  // Start game
  socket.on('start-game', (data) => {
    const { roomId, gameConfig } = data;
    
    try {
      // Check if game already exists for this room
      let game;
      try {
        game = gameManager.getGame(roomId);
        console.log(`Game already started in room ${roomId}, skipping...`);
        return; // Game already started, ignore
      } catch (e) {
        // Game doesn't exist yet, create it
        game = gameManager.createGame(roomId, gameConfig);
      }
      
      // Get all players in the room
      const roomPlayers = playerManager.getRoomPlayers(roomId);
      
      // Assign roles: randomly select imposters
      const impostorCount = gameConfig.impostorCount || Math.max(1, Math.floor(roomPlayers.length / 3));
      const shuffled = [...roomPlayers].sort(() => Math.random() - 0.5);
      
      for (let i = 0; i < Math.min(impostorCount, shuffled.length); i++) {
        playerManager.assignRoleToPlayer(shuffled[i].id, 'imposter');
      }
      
      for (let i = impostorCount; i < shuffled.length; i++) {
        playerManager.assignRoleToPlayer(shuffled[i].id, 'crewmate');
      }
      
      const gameState = gameManager.getGameState(roomId);
      const playersWithRoles = playerManager.getRoomPlayers(roomId);
      
      io.to(roomId).emit('game-started', {
        gameState,
        players: playersWithRoles
      });
      
      console.log(`Game started in room ${roomId} with ${impostorCount} imposters and ${roomPlayers.length - impostorCount} crewmates`);
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Handle player action (vote, report, task, etc.)
  socket.on('player-action', (data) => {
    const { roomId, actionType, targetPlayerId, details } = data;
    
    try {
      const action = gameManager.recordAction(roomId, socket.id, actionType, targetPlayerId, details);
      
      io.to(roomId).emit('action-recorded', {
        action,
        gameState: gameManager.getGameState(roomId)
      });
      
      console.log(`Action recorded: ${actionType} in room ${roomId}`);
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Handle voting
  socket.on('vote', (data) => {
    const { roomId, votedPlayerId } = data;
    
    try {
      gameManager.recordVote(roomId, socket.id, votedPlayerId);
      const votes = gameManager.getVotes(roomId);
      
      io.to(roomId).emit('vote-recorded', {
        votes,
        voteCount: Object.keys(votes).length
      });
      
      // Check if voting is complete
      const roomPlayers = playerManager.getRoomPlayers(roomId);
      if (Object.keys(votes).length === roomPlayers.length) {
        const eliminatedPlayer = gameManager.tallyvotes(roomId);
        io.to(roomId).emit('voting-complete', {
          eliminatedPlayer,
          gameState: gameManager.getGameState(roomId)
        });
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Handle chat message
  socket.on('send-message', (data) => {
    const { roomId, message, playerName } = data;
    
    io.to(roomId).emit('message-received', {
      playerName,
      message,
      timestamp: new Date()
    });
  });

  // Leave room
  socket.on('leave-room', (data) => {
    const { roomId } = data;
    
    try {
      const player = playerManager.getPlayer(socket.id);
      playerManager.removePlayerFromRoom(roomId, socket.id);
      
      socket.leave(roomId);
      
      io.to(roomId).emit('player-left', {
        players: playerManager.getRoomPlayers(roomId),
        message: `${player?.name} left the game`
      });
      
      console.log(`Player ${socket.id} left room ${roomId}`);
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    playerManager.removePlayer(socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
