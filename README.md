# Gamified Multiplayer Application

A real-time multiplayer gaming framework inspired by Among Us, built with Node.js/Express backend and React frontend using WebSocket communication via Socket.IO.

## Features

- **Real-time Multiplayer Gameplay** - WebSocket-based communication for instant player synchronization
- **Role-based Gameplay** - Randomly assigned roles (Imposter/Crewmate) with different objectives
- **Voting & Discussion System** - Round-based voting to eliminate players
- **Task System** - Crewmates can complete tasks to contribute to team victory
- **Chat System** - In-game messaging for strategy and discussion
- **Room Management** - Create and join game rooms with friends
- **Authentication** - User registration/login with JWT tokens
- **Quick Join** - No account required, just enter a username

## Project Structure

```
gamifiedapp/
├── server/                    # Node.js Express backend
│   ├── src/
│   │   ├── index.js          # Main server file
│   │   ├── game/
│   │   │   ├── gameManager.js    # Game state management
│   │   │   └── playerManager.js  # Player management
│   │   └── auth/
│   │       ├── routes.js         # Authentication endpoints
│   │       └── authMiddleware.js # JWT middleware
│   └── package.json
│
└── client/                    # React frontend
    ├── src/
    │   ├── App.js
    │   ├── pages/
    │   │   ├── Auth.js           # Login/Register page
    │   │   └── RoomSelection.js  # Room join/create
    │   ├── components/
    │   │   ├── GameLobby.js      # Pre-game lobby
    │   │   └── GameBoard.js      # Main game interface
    │   ├── services/
    │   │   └── gameService.js    # Socket.IO client
    │   └── public/
    └── package.json
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm run dev
```

The server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The client will run on `http://localhost:3000`

## How to Play

### Starting a Game

1. **Authentication**
   - Register/Login with credentials or use Quick Join
   - No account needed for Quick Join

2. **Room Selection**
   - Create a new room to become host
   - Or join an existing room with a Room ID

3. **Game Lobby**
   - Wait for players to join (minimum 2 players)
   - Host starts the game when ready
   - Players are randomly assigned roles

4. **Gameplay Phases**
   - **Task Phase**: Crewmates complete tasks, Imposters sabotage
   - **Discussion Phase**: All players discuss and share information
   - **Voting Phase**: Vote to eliminate suspicious players

### Winning Conditions

**Crewmates Win When:**
- All tasks are completed
- All imposters are eliminated

**Imposters Win When:**
- Imposters equal or outnumber crewmates

## Game Configuration

Default game settings (customizable):
```javascript
{
  impostorCount: Math.ceil(players.length / 3),
  maxRounds: 10,
  discussionTime: 15,    // seconds
  votingTime: 10,        // seconds
  taskTime: 45          // seconds
}
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/quick-join` - Join without account

## WebSocket Events

### Client → Server
- `join-room` - Join a game room
- `start-game` - Start the game (host only)
- `player-action` - Perform game action
- `vote` - Vote to eliminate player
- `send-message` - Send chat message
- `leave-room` - Leave the game room

### Server → Client
- `player-joined` - Player joined room
- `game-started` - Game has started
- `player-left` - Player left room
- `action-recorded` - Game action processed
- `vote-recorded` - Vote received
- `voting-complete` - Voting round finished
- `message-received` - Chat message received

## Technology Stack

**Backend:**
- Node.js
- Express.js
- Socket.IO
- JWT (Authentication)
- bcrypt (Password hashing)

**Frontend:**
- React
- Socket.IO Client
- Axios
- React Router

## Development

### Server Development
```bash
cd server
npm run dev
```
Runs with nodemon for auto-reload

### Client Development
```bash
cd client
npm start
```
Runs on localhost:3000 with hot reload

### Building for Production

Client:
```bash
cd client
npm run build
```

## Future Enhancements

- [ ] Advanced map navigation
- [ ] Multiple game modes
- [ ] Persistent player statistics
- [ ] Spectator mode
- [ ] Mobile app support
- [ ] Custom room settings UI
- [ ] Sound effects and animations
- [ ] Ranked matchmaking
- [ ] In-game economy system

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues or questions, please create an issue in the repository.
