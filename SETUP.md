# Setup Instructions

## Prerequisites Installation

### 1. Install Node.js

Download and install from [nodejs.org](https://nodejs.org) (LTS version recommended)

After installation, verify:
```bash
node --version
npm --version
```

## Quick Start Guide

### Step 1: Start the Backend Server

```bash
cd server
npm install
npm run dev
```

Server will run on: `http://localhost:5000`

Expected output:
```
Server running on port 5000
```

### Step 2: Start the Frontend Client (in a new terminal)

```bash
cd client
npm install
npm start
```

Client will run on: `http://localhost:3000`

Your browser should automatically open the application.

## Game Setup

### First Time Playing

1. **Login/Register**
   - Choose "Quick Join" to play without creating an account
   - Or register/login with credentials

2. **Create a Room**
   - Click "Create Room"
   - Share the generated Room ID with friends

3. **Invite Players**
   - Share the Room ID
   - Friends can join with the same ID

4. **Start Game**
   - Host (first player) can click "Start Game"
   - Minimum 2 players required

5. **Play**
   - Follow in-game instructions
   - Complete tasks or eliminate imposters
   - Chat with other players

## Troubleshooting

### Port Already in Use
If port 5000 is busy, modify in `server/src/index.js`:
```javascript
const PORT = process.env.PORT || 8080; // Change 5000 to 8080
```

If port 3000 is busy for client, run:
```bash
PORT=3001 npm start
```

### Connection Issues
Ensure both server and client are running:
- Server: http://localhost:5000 (check terminal)
- Client: http://localhost:3000 (check browser)

### Clear Cache
If experiencing issues:
```bash
# Clear node modules and reinstall
rm -r node_modules package-lock.json
npm install
```

## Project Structure

```
gamifiedapp/
├── README.md              # Project overview
├── SETUP.md              # This file
├── .gitignore
├── server/               # Backend
│   ├── src/
│   │   ├── index.js
│   │   ├── game/
│   │   └── auth/
│   ├── package.json
│   └── .env
└── client/               # Frontend
    ├── src/
    │   ├── App.js
    │   ├── pages/
    │   ├── components/
    │   └── services/
    ├── public/
    └── package.json
```

## Development Commands

### Server
```bash
npm run dev      # Run with auto-reload (nodemon)
npm start        # Run production
```

### Client
```bash
npm start        # Development server
npm build        # Production build
npm test         # Run tests
```

## Game Features

- **Real-time Multiplayer** - Play with friends online
- **Role Assignment** - Random Imposter/Crewmate roles
- **Voting System** - Vote to eliminate players
- **Task System** - Complete tasks to win
- **Chat System** - Communicate with players
- **Room Management** - Create and join game rooms
- **Authentication** - Secure user accounts

## Tips for Playing

1. **As Crewmate:**
   - Complete tasks to help your team
   - Work together to find the imposter
   - Report suspicious behavior

2. **As Imposter:**
   - Sabotage tasks without getting caught
   - Eliminate crewmates when possible
   - Act innocent during voting

3. **General:**
   - Communicate in chat strategically
   - Pay attention to other players' behavior
   - Vote carefully during voting phases

## Next Steps

1. Start the server and client
2. Create a room and invite friends
3. Play and enjoy!

For more information, see README.md
