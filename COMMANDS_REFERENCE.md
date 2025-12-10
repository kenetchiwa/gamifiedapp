# Features & Commands Reference

## 🎮 Game Features

### Gameplay Features
- [x] Real-time multiplayer (2+ players)
- [x] Random role assignment (Imposter/Crewmate)
- [x] Task completion system
- [x] Voting mechanism with tally
- [x] Player elimination tracking
- [x] Round-based game flow
- [x] Discussion phase (15s default)
- [x] Voting phase (10s default)
- [x] Task phase (45s default)
- [x] Chat messaging during game
- [x] Win condition checking
- [x] Game state persistence

### User Features
- [x] User registration with email
- [x] Secure login with password hashing
- [x] Quick join without account
- [x] JWT token authentication
- [x] Create game rooms
- [x] Join rooms by ID
- [x] Room-based player management
- [x] Player status tracking
- [x] Player disconnection handling

### UI/UX Features
- [x] Gradient design theme
- [x] Responsive layout
- [x] Smooth animations
- [x] Real-time status updates
- [x] Error handling and messages
- [x] Player avatar generation
- [x] Color-coded player states
- [x] Game statistics display
- [x] Intuitive navigation
- [x] Mobile-friendly design

---

## 🔧 Development Commands

### Backend Commands

**Install dependencies:**
```bash
cd server
npm install
```

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

**Check server health:**
```bash
curl http://localhost:5000/api/health
```

### Frontend Commands

**Install dependencies:**
```bash
cd client
npm install
```

**Development (with hot-reload):**
```bash
npm start
```

**Production build:**
```bash
npm run build
```

**Run tests:**
```bash
npm test
```

### Setup Scripts

**Windows:**
```powershell
.\setup.bat
```

**Linux/Mac:**
```bash
bash setup.sh
```

---

## 🎮 Game Commands (WebSocket Events)

### Connection Events
```javascript
// Join a game room
socket.emit('join-room', {
  roomId: 'ABC123',
  playerName: 'PlayerName',
  token: 'jwt-token'
});

// Receive: player-joined
socket.on('player-joined', (data) => {
  console.log('Players:', data.players);
});
```

### Game Events
```javascript
// Start the game
socket.emit('start-game', {
  roomId: 'ABC123',
  gameConfig: {
    impostorCount: 2,
    maxRounds: 10,
    discussionTime: 15,
    votingTime: 10,
    taskTime: 45,
    gameMode: 'standard'
  }
});

// Receive: game-started
socket.on('game-started', (data) => {
  console.log('Game started:', data.gameState);
});
```

### Action Events
```javascript
// Complete a task
socket.emit('player-action', {
  roomId: 'ABC123',
  actionType: 'completeTask',
  targetPlayerId: null,
  details: { taskId: 'task-001' }
});

// Report a body
socket.emit('player-action', {
  roomId: 'ABC123',
  actionType: 'report',
  targetPlayerId: 'player-002',
  details: { location: 'Cafeteria' }
});

// Sabotage (Imposter only)
socket.emit('player-action', {
  roomId: 'ABC123',
  actionType: 'sabotage',
  targetPlayerId: null,
  details: { type: 'lights' }
});

// Kill player (Imposter only)
socket.emit('player-action', {
  roomId: 'ABC123',
  actionType: 'kill',
  targetPlayerId: 'crewmate-id',
  details: {}
});

// Receive: action-recorded
socket.on('action-recorded', (data) => {
  console.log('Action:', data.action);
});
```

### Voting Events
```javascript
// Cast a vote
socket.emit('vote', {
  roomId: 'ABC123',
  votedPlayerId: 'player-to-eliminate'
});

// Receive: vote-recorded
socket.on('vote-recorded', (data) => {
  console.log('Votes:', data.votes);
  console.log('Total votes:', data.voteCount);
});

// Receive: voting-complete
socket.on('voting-complete', (data) => {
  console.log('Eliminated:', data.eliminatedPlayer);
  console.log('New game state:', data.gameState);
});
```

### Communication Events
```javascript
// Send message
socket.emit('send-message', {
  roomId: 'ABC123',
  message: 'I saw him near the vent!',
  playerName: 'PlayerName'
});

// Receive: message-received
socket.on('message-received', (data) => {
  console.log(data.playerName + ': ' + data.message);
});
```

### Room Events
```javascript
// Leave room
socket.emit('leave-room', {
  roomId: 'ABC123'
});

// Receive: player-left
socket.on('player-left', (data) => {
  console.log('Players remaining:', data.players);
});
```

---

## 🔐 API Commands

### Authentication Endpoints

**Register User:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "password123",
    "email": "john@example.com"
  }'
```

**Login User:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "password123"
  }'
```

**Quick Join:**
```bash
curl -X POST http://localhost:5000/api/auth/quick-join \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe"
  }'
```

**Health Check:**
```bash
curl http://localhost:5000/api/health
```

---

## 📊 Game Configuration Options

### Default Configuration
```javascript
{
  impostorCount: Math.ceil(players.length / 3),
  maxRounds: 10,
  discussionTime: 15,     // seconds
  votingTime: 10,         // seconds
  taskTime: 45,           // seconds
  gameMode: 'standard'    // 'standard' or 'custom'
}
```

### Customizable Settings
- **Imposter Count**: 1-4 (usually 1/3 of players)
- **Max Rounds**: 5-20
- **Discussion Time**: 10-60 seconds
- **Voting Time**: 5-30 seconds
- **Task Time**: 30-120 seconds
- **Game Mode**: Standard or Custom

---

## 🎯 Game States

### Phase States
- `ongoing` - Tasks being completed
- `discussion` - Players discussing
- `voting` - Players voting to eliminate
- `ended` - Game finished

### Player States
- `alive` - Active in game
- `dead/eliminated` - Out of game
- `idle` - In room, not in game

### Role States
- `imposter` - Objective: Eliminate or sabotage
- `crewmate` - Objective: Complete tasks
- `null` - Not yet assigned

---

## 📱 Platform Support

### Tested Browsers
- [x] Chrome 90+
- [x] Firefox 88+
- [x] Safari 14+
- [x] Edge 90+
- [x] Mobile Chrome
- [x] Mobile Safari

### Operating Systems
- [x] Windows (7+)
- [x] macOS (10.12+)
- [x] Linux (Ubuntu 18.04+)
- [x] Mobile iOS
- [x] Mobile Android

---

## 🔧 Configuration Files

### Server Configuration (`.env`)
```
NODE_ENV=development
PORT=5000
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://localhost:3000
```

### Client Configuration (`.env`)
```
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 📚 Useful Commands Cheat Sheet

```bash
# Setup
npm install                    # Install dependencies
npm run dev                   # Run development server
npm start                     # Run production server
npm run build                 # Build for production
npm test                      # Run tests

# Useful curl commands
curl http://localhost:5000/api/health     # Check health
curl -X POST http://localhost:5000/api/auth/quick-join \
  -H "Content-Type: application/json" \
  -d '{"username":"test"}'               # Quick join

# Environment
$env:PORT = 3000             # Set port (PowerShell)
export PORT=3000             # Set port (Bash)

# File operations
mkdir newdir                  # Create directory
rm -r folder                  # Remove folder
cd ..                        # Go to parent directory
ls -la                       # List files (detailed)
```

---

## 🐛 Debug Commands

### Check if ports are in use
```bash
# Windows PowerShell
Get-NetTCPConnection -LocalPort 5000

# Linux/Mac
lsof -i :5000
lsof -i :3000
```

### Kill process on port
```bash
# Windows PowerShell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess

# Linux/Mac
kill -9 $(lsof -t -i :5000)
```

### View server logs
```bash
# Check terminal output for server
# Look for: "Server running on port 5000"
# Look for: "New client connected: socket-id"
```

### Browser DevTools
- **Console**: Check for errors
- **Network**: Monitor WebSocket connections
- **Application**: View local storage and cookies
- **Performance**: Check render performance

---

## 📊 Monitoring & Analytics

### Server Metrics to Track
- Connected players per room
- Active games
- Vote distribution
- Game duration
- Error rates
- Message frequency

### Player Metrics to Track
- Games played
- Win rate
- Average game duration
- Task completion rate
- Vote accuracy

---

## 🚀 Performance Tips

1. **Browser Optimization**
   - Clear cache regularly
   - Use modern browser versions
   - Close unnecessary tabs

2. **Server Optimization**
   - Monitor memory usage
   - Check database queries (if using DB)
   - Implement caching

3. **Network Optimization**
   - Use fast internet connection
   - Reduce message size
   - Implement message batching

4. **Code Optimization**
   - Use React.memo for expensive components
   - Implement lazy loading
   - Debounce socket events

---

## 🎓 Learning Resources

**Documentation Files:**
- README.md - Overview
- SETUP.md - Installation
- API.md - API Reference
- GUIDE.md - Features
- PROJECT_SUMMARY.md - Architecture

**Code Examples:**
- See `server/src/` for backend examples
- See `client/src/` for frontend examples
- Check comments in source files

---

## 🆘 Troubleshooting Checklist

- [ ] Node.js installed and updated
- [ ] Both servers running (backend + frontend)
- [ ] Correct ports (5000 backend, 3000 frontend)
- [ ] No firewall blocking connections
- [ ] Browser cache cleared
- [ ] Environment variables set correctly
- [ ] Dependencies installed (npm install)
- [ ] Internet connection stable

---

## 📞 Support Resources

1. **Documentation**
   - Check README.md
   - Review API.md
   - See SETUP.md

2. **Common Issues**
   - Port conflicts → Change PORT in .env
   - Connection issues → Check URLs
   - Build errors → Delete node_modules and reinstall

3. **Development**
   - Add console.log() for debugging
   - Use browser DevTools
   - Check server terminal output

---

**Happy Coding! 🎮**

Last Updated: December 2024
