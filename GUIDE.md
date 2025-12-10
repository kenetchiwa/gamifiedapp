# Gamified Multiplayer Application - Complete Guide

## 🎮 Overview

This is a **real-time multiplayer gaming framework** similar to Among Us, built with modern web technologies. It supports:

- Real-time multiplayer gameplay with WebSocket communication
- Role-based gameplay (Imposters vs Crewmates)
- Voting and elimination mechanics
- Task completion system
- In-game chat and discussion
- User authentication and room management

## 📁 Project Structure

```
gamifiedapp/
├── README.md                 # Main documentation
├── SETUP.md                 # Detailed setup instructions
├── API.md                   # API documentation
├── setup.bat               # Windows setup script
├── setup.sh                # Linux/Mac setup script
│
├── server/                 # Backend (Node.js + Express + Socket.IO)
│   ├── src/
│   │   ├── index.js        # Main server file
│   │   ├── game/
│   │   │   ├── gameManager.js    # Game logic & state
│   │   │   └── playerManager.js  # Player management
│   │   └── auth/
│   │       ├── routes.js         # Auth endpoints
│   │       └── authMiddleware.js # JWT auth
│   ├── package.json
│   └── .env                # Environment config
│
└── client/                 # Frontend (React)
    ├── src/
    │   ├── App.js          # Main app component
    │   ├── pages/
    │   │   ├── Auth.js           # Login/Register page
    │   │   └── RoomSelection.js  # Room management
    │   ├── components/
    │   │   ├── GameLobby.js      # Pre-game lobby
    │   │   └── GameBoard.js      # Main game interface
    │   ├── services/
    │   │   └── gameService.js    # Socket.IO client service
    │   └── public/
    │       └── index.html
    ├── package.json
    └── .env
```

## 🚀 Getting Started

### Option 1: Automated Setup (Windows)
```powershell
.\setup.bat
```

### Option 2: Automated Setup (Linux/Mac)
```bash
bash setup.sh
```

### Option 3: Manual Setup

**Step 1: Install Dependencies**
```bash
cd server
npm install

cd ../client
npm install
```

**Step 2: Start Backend**
```bash
cd server
npm run dev
```
Server runs on: `http://localhost:5000`

**Step 3: Start Frontend** (new terminal)
```bash
cd client
npm start
```
Client runs on: `http://localhost:3000`

## 🎯 Core Features

### 1. **Authentication**
- User registration with encrypted passwords
- User login with JWT tokens
- Quick join without account creation
- Token-based API security

### 2. **Room Management**
- Create new game rooms
- Join existing rooms with Room ID
- Auto-generated room codes
- Room cleanup when empty

### 3. **Game Mechanics**
- **Random Role Assignment**: Imposters vs Crewmates
- **Objective System**:
  - Crewmates: Complete tasks & eliminate imposters
  - Imposters: Sabotage & eliminate crewmates
- **Voting System**: Democratic player elimination
- **Round Management**: Multiple rounds with phase transitions
- **Win Conditions**:
  - Crewmates: All tasks done OR all imposters gone
  - Imposters: Equal/outnumber remaining crewmates

### 4. **Communication**
- Real-time chat system
- Discussion phase for strategy
- Voting phase for elimination
- Player status visibility

### 5. **Game State Management**
- Real-time player status tracking
- Action logging and history
- Vote tallying
- Elimination tracking
- Task completion tracking

## 🎲 Game Flow

```
1. Authentication → Login/Quick Join
2. Room Selection → Create or Join Room
3. Game Lobby → Wait for players & host starts
4. Game Start → Roles assigned randomly
5. Task Phase → Crewmates work, Imposters sabotage
6. Discussion → 15s for players to discuss
7. Voting → 10s to vote for elimination
8. Elimination → Remove most voted player
9. Repeat → Continue rounds until win condition
10. End Game → Results screen
```

## 🔧 Technology Stack

**Backend:**
- Node.js - Runtime environment
- Express.js - Web server framework
- Socket.IO - Real-time communication
- JWT - Authentication tokens
- bcrypt - Password hashing
- UUID - Unique identifiers

**Frontend:**
- React 18 - UI framework
- Socket.IO Client - WebSocket client
- Axios - HTTP client
- React Router - Navigation
- CSS - Styling

## 📊 Game Configuration

Default settings (in `GameLobby.js`):
```javascript
{
  impostorCount: Math.ceil(players.length / 3),  // ~1/3 imposters
  maxRounds: 10,
  discussionTime: 15,    // seconds
  votingTime: 10,        // seconds
  taskTime: 45          // seconds
}
```

## 🔐 Security Features

- JWT token authentication
- Password hashing with bcrypt
- CORS protection
- WebSocket connection security
- User session management
- Token expiration (7 days)

## 📱 Client Components

### Auth Page
- Login/Register form
- Quick join option
- Form validation
- Error handling

### Room Selection Page
- Create new room
- Join existing room
- Room ID sharing
- Game tips

### Game Lobby
- Player list
- Game settings display
- Start game button
- Status indicators

### Game Board
- Task area (for gameplay)
- Voting interface
- Player status panel
- Real-time chat

## 🎮 How to Play

### As a Crewmate:
1. Complete assigned tasks
2. Identify and vote out imposters
3. Work with other crewmates
4. Win when all tasks done or imposters eliminated

### As an Imposter:
1. Sabotage tasks without being caught
2. Eliminate crewmates strategically
3. Blend in and deceive others
4. Win when imposters equal crewmates

## 📝 API Overview

### Authentication Endpoints
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login user
- `POST /api/auth/quick-join` - Quick join without account

### WebSocket Events
- `join-room` - Enter game room
- `start-game` - Begin gameplay
- `player-action` - Perform game action
- `vote` - Cast vote for elimination
- `send-message` - Send chat message
- `leave-room` - Exit game room

See `API.md` for complete documentation.

## 🛠️ Development

### Server Development
```bash
cd server
npm run dev          # Run with hot-reload (nodemon)
npm start           # Production run
```

### Client Development
```bash
cd client
npm start           # Dev server with hot-reload
npm run build       # Production build
```

### Environment Variables

**Server** (`.env`):
```
NODE_ENV=development
PORT=5000
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://localhost:3000
```

**Client** (`.env`):
```
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_API_URL=http://localhost:5000/api
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change server port in server/src/index.js
const PORT = process.env.PORT || 8080;

# Or use PORT environment variable
$env:PORT = 3000; npm run dev
```

### Connection Issues
- Ensure both server and client are running
- Check firewall settings
- Verify URLs match between client and server

### WebSocket Errors
- Clear browser cache
- Restart both server and client
- Check for CORS issues in browser console

## 📈 Scalability Considerations

Current implementation uses in-memory storage. For production:

1. **Database Integration**
   - Store user accounts
   - Persist game history
   - Track player statistics

2. **Redis Caching**
   - Cache room states
   - Session management
   - Real-time data

3. **Load Balancing**
   - Multiple server instances
   - Socket.IO adapter (Redis)
   - Horizontal scaling

4. **Monitoring**
   - Error tracking
   - Performance metrics
   - User analytics

## 🎨 Customization

### Modify Game Rules
Edit `server/src/game/gameManager.js`:
```javascript
const game = {
  maxRounds: 10,           // Change max rounds
  impostorCount: 2,        // Change imposter count
  config: {
    discussionTime: 15,    // Adjust discussion time
    votingTime: 10,        // Adjust voting time
    taskTime: 45          // Adjust task time
  }
};
```

### Customize UI
Edit component files in `client/src/components/` and `client/src/pages/`

### Change Colors
Edit CSS files for custom theme colors

## 📚 Documentation Files

- **README.md** - Project overview and features
- **SETUP.md** - Installation and configuration guide
- **API.md** - Complete API documentation
- **This file** - Feature guide and architecture

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- Advanced UI animations
- Additional game modes
- Persistent statistics
- Mobile optimization
- Sound effects
- Custom maps

## 📄 License

MIT License - Feel free to use and modify

## 🎓 Learning Resources

This project demonstrates:
- Real-time WebSocket communication
- React component architecture
- Express.js API design
- Game state management
- Authentication & security
- Full-stack JavaScript development

## 🚀 Next Steps

1. **Install dependencies** - Run setup script or manual install
2. **Start the servers** - Backend and frontend
3. **Create a room** - Get a Room ID
4. **Invite friends** - Share Room ID
5. **Play and enjoy!** - Experience the game

## 💡 Tips for Best Experience

1. **Smooth Gameplay**
   - Use modern browsers (Chrome, Firefox, Edge)
   - Good internet connection
   - 2+ players for full experience

2. **Strategic Play**
   - Pay attention to player behavior
   - Use chat strategically
   - Vote carefully during discussions

3. **Customization**
   - Adjust game settings before starting
   - Create house rules with friends
   - Experiment with different configurations

## 📞 Support & Issues

If you encounter issues:
1. Check the SETUP.md file
2. Review API.md for endpoint details
3. Check browser console for errors
4. Verify server logs for backend issues
5. Ensure both servers are running

## 🎉 Enjoy!

You now have a fully functional multiplayer gamified application ready to play with friends. Have fun and may the best player win! 🏆

---

**Last Updated:** December 2024
**Version:** 1.0.0
