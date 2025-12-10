# System Architecture & Flow Diagrams

## 🏗️ Overall System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     GAMIFIED MULTIPLAYER APP                     │
└─────────────────────────────────────────────────────────────────┘
                               │
                ┌──────────────┼──────────────┐
                ▼              ▼              ▼
        ┌─────────────┐ ┌──────────┐ ┌──────────────┐
        │   Client    │ │ Backend  │ │ Documentation
        │  (React)    │ │(Node.js) │ │  & Setup
        ├─────────────┤ ├──────────┤ └──────────────┘
        │ Port: 3000  │ │Port: 5000│
        └─────────────┘ └──────────┘
              │              │
              └──────┬───────┘
                     │
              WebSocket (Socket.IO)
                     │
        Real-time bidirectional communication
```

---

## 🔄 Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (React)                        │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Auth Page   │  │ Room Select  │  │ Game Board   │     │
│  │  (Login)     │  │ (Join/Create)│  │ (Play)       │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│        │                  │                  │              │
│        └──────────────────┴──────────────────┘              │
│                         │                                   │
│                 ┌────────▼────────┐                        │
│                 │ gameService.js  │                        │
│                 │ (Socket.IO)     │                        │
│                 └────────┬────────┘                        │
└────────────────────────────┼──────────────────────────────┘
                             │
                    WebSocket Events
                             │
┌────────────────────────────▼──────────────────────────────┐
│                    SERVER (Node.js)                        │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐ │
│  │  Socket.IO Connection Handler (index.js)             │ │
│  │  - Connection management                             │ │
│  │  - Event routing                                     │ │
│  │  - Room broadcasting                                 │ │
│  └──────────┬───────────────────┬──────────────────────┘ │
│             │                   │                         │
│    ┌────────▼────────┐ ┌────────▼────────┐               │
│    │ Game Manager    │ │ Player Manager  │               │
│    │                 │ │                 │               │
│    │ - Game state    │ │ - Players       │               │
│    │ - Rounds        │ │ - Rooms         │               │
│    │ - Voting        │ │ - Status        │               │
│    │ - Actions       │ │ - Tasks         │               │
│    └────────┬────────┘ └────────┬────────┘               │
│             │                   │                         │
│    ┌────────▼───────────────────▼────────┐               │
│    │  Auth System                        │               │
│    │  - JWT tokens                       │               │
│    │  - Password hashing (bcrypt)        │               │
│    │  - Quick join                       │               │
│    └────────────────────────────────────┘               │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │ In-Memory Storage                                  │   │
│  │ (Players, Games, Rooms)                            │   │
│  │ [Future: Replace with MongoDB/PostgreSQL]          │   │
│  └────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────┘
```

---

## 🎮 Game Flow Diagram

```
START
  │
  ▼
┌─────────────────┐
│  Authentication │  ─────────────────┐
├─────────────────┤                   │
│ Login / Register│ or Quick Join      │
│ Generate JWT    │                    │
└────────┬────────┘                    │
         │                            │
         ▼                            │
    ┌─────────────┐                  │
    │ Room Select ◄──────────────────┘
    ├─────────────┤
    │ Create Room │ or Join Room
    │ Get Room ID │    (Enter Code)
    └────────┬────┘
             │
             ▼
    ┌──────────────────┐
    │  Game Lobby      │
    ├──────────────────┤
    │ Players: 2+      │
    │ Settings Display │
    │ [Host: Start]    │
    └────────┬─────────┘
             │
             ▼
    ┌──────────────────────┐
    │  Game Started        │
    ├──────────────────────┤
    │ Role Assignment:     │
    │ - Imposters: 1/3     │
    │ - Crewmates: 2/3     │
    └────────┬─────────────┘
             │
             ▼
    ┌──────────────────────┐
    │  Task Phase (45s)    │ ◄────┐
    ├──────────────────────┤      │
    │ - Crewmates: Work    │      │
    │ - Imposters: Sabotage│      │
    │ - Chat Available     │      │
    └────────┬─────────────┘      │
             │                    │
             ▼                    │
    ┌──────────────────────┐      │
    │ Discussion (15s)     │      │
    ├──────────────────────┤      │
    │ - All players chat   │      │
    │ - Share information  │      │
    └────────┬─────────────┘      │
             │                    │
             ▼                    │
    ┌──────────────────────┐      │
    │ Voting Phase (10s)   │      │
    ├──────────────────────┤      │
    │ - Vote to eliminate  │      │
    │ - Most votes = OUT   │      │
    └────────┬─────────────┘      │
             │                    │
             ▼                    │
    ┌──────────────────────┐      │
    │ Check Win Condition  │      │
    ├──────────────────────┤      │
    │ Crewmates win if:    │      │
    │ - All tasks done     │      │
    │ - All imposters gone │      │
    │                      │      │
    │ Imposters win if:    │      │
    │ - Equal crewmates    │      │
    └──────┬───────────────┘      │
           │                      │
           ├─ No ──────────────────┘ (Continue to next round)
           │
           └─ Yes
             │
             ▼
    ┌──────────────────────┐
    │   Game Over          │
    ├──────────────────────┤
    │ Results:             │
    │ - Winner            │
    │ - Player Stats      │
    │ - Play Again?       │
    └──────────────────────┘
             │
             ▼
           END
```

---

## 🔌 WebSocket Event Flow

```
CLIENT                              SERVER

────────────────────────────────────────────────────────

Join Room
┌──────────────────────┐
│ emit: 'join-room'    │ ─────────────────────────┐
│ {roomId, name, token}│                          │
└──────────────────────┘                          │
                                      ┌────────────▼──────┐
                                      │ Validate token    │
                                      │ Create player     │
                                      │ Add to room       │
                                      └────────────┬──────┘
        ┌─────────────────────────────────────────┘
        │
        ▼
┌──────────────────────┐
│ on: 'player-joined'  │ ◄──────────────────────┐
│ {players, message}   │                        │
└──────────────────────┘        ┌───────────────┴──────┐
                                │ Broadcast to room    │
                                │ (all clients get it) │
                                └──────────────────────┘

────────────────────────────────────────────────────────

Start Game
┌──────────────────────┐
│ emit: 'start-game'   │ ─────────────────────────┐
│ {roomId, gameConfig} │                          │
└──────────────────────┘                          │
                                      ┌────────────▼──────────┐
                                      │ Create game instance  │
                                      │ Assign roles randomly │
                                      │ Initialize game state │
                                      └────────────┬──────────┘
        ┌─────────────────────────────────────────┘
        │
        ▼
┌──────────────────────┐
│ on: 'game-started'   │ ◄──────────────────────┐
│ {gameState, players} │                        │
└──────────────────────┘        ┌───────────────┴──────────┐
                                │ Broadcast to room        │
                                │ All players now playing  │
                                └──────────────────────────┘

────────────────────────────────────────────────────────

Player Action
┌──────────────────────┐
│ emit: 'player-action'│ ─────────────────────────┐
│ {action, target}     │                          │
└──────────────────────┘                          │
                                      ┌────────────▼────────────┐
                                      │ Record action           │
                                      │ Update game state       │
                                      │ Check win conditions    │
                                      └────────────┬────────────┘
        ┌─────────────────────────────────────────┘
        │
        ▼
┌──────────────────────┐
│ on: 'action-recorded'│ ◄──────────────────────┐
│ {action, gameState}  │                        │
└──────────────────────┘        ┌───────────────┴──────────┐
                                │ Broadcast to room        │
                                │ All see the action       │
                                └──────────────────────────┘

────────────────────────────────────────────────────────

Vote
┌──────────────────────┐
│ emit: 'vote'         │ ─────────────────────────┐
│ {roomId, votedId}    │                          │
└──────────────────────┘                          │
                                      ┌────────────▼──────┐
                                      │ Record vote       │
                                      │ Check if complete │
                                      │ If yes: Tally     │
                                      └────────────┬──────┘
        ┌─────────────────────────────────────────┘
        │
        ├─ Voting not complete
        │  │
        │  ▼
        │ ┌──────────────────────┐
        │ │ on: 'vote-recorded'  │ ◄──────────────────────┐
        │ │ {votes, voteCount}   │                        │
        │ │ Current vote status  │    ┌──────────────┐    │
        │ └──────────────────────┘    │ Broadcast    │    │
        │                             │ to all       │    │
        │                             └──────────────┘    │
        │
        └─ Voting complete
           │
           ▼
        ┌──────────────────────┐
        │ on: 'voting-complete'│ ◄──────────────────────┐
        │ {eliminated, state}  │                        │
        │ Player eliminated!   │    ┌──────────────┐    │
        └──────────────────────┘    │ Broadcast    │    │
                                    │ to all       │    │
                                    └──────────────┘    │

────────────────────────────────────────────────────────
```

---

## 📊 Game State Management

```
┌───────────────────────────────────────┐
│         GAME STATE OBJECT             │
├───────────────────────────────────────┤
│                                       │
│  gameId: "uuid"                       │
│  roomId: "ABC123"                     │
│  status: "ongoing|voting|ended"       │
│  round: 1-10                          │
│                                       │
│  ┌─────────────────────────────────┐ │
│  │ Players Array                   │ │
│  ├─────────────────────────────────┤ │
│  │ {                               │ │
│  │   id: "socket-id"               │ │
│  │   name: "PlayerName"            │ │
│  │   role: "imposter|crewmate"    │ │
│  │   alive: true|false             │ │
│  │   tasks: [...],                 │ │
│  │   completedTasks: [...]         │ │
│  │ }                               │ │
│  └─────────────────────────────────┘ │
│                                       │
│  ┌─────────────────────────────────┐ │
│  │ Votes Object                    │ │
│  ├─────────────────────────────────┤ │
│  │ {                               │ │
│  │   "voter-id": "voted-player-id",│ │
│  │   ...                           │ │
│  │ }                               │ │
│  └─────────────────────────────────┘ │
│                                       │
│  ┌─────────────────────────────────┐ │
│  │ Actions Array                   │ │
│  ├─────────────────────────────────┤ │
│  │ {                               │ │
│  │   actionType: "completeTask",   │ │
│  │   playerId: "...",              │ │
│  │   timestamp: "ISO string",      │ │
│  │   ...                           │ │
│  │ }                               │ │
│  └─────────────────────────────────┘ │
│                                       │
│  ┌─────────────────────────────────┐ │
│  │ Eliminations Array              │ │
│  ├─────────────────────────────────┤ │
│  │ {                               │ │
│  │   playerId: "...",              │ │
│  │   round: 1,                     │ │
│  │   method: "voting|kill",        │ │
│  │   timestamp: "ISO string"       │ │
│  │ }                               │ │
│  └─────────────────────────────────┘ │
│                                       │
│  config: { /* game settings */ }      │
│                                       │
└───────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
┌──────────────────────────────────────────┐
│        USER AUTHENTICATION FLOW          │
└──────────────────────────────────────────┘

                    ┌──────────────────┐
                    │  New User?       │
                    └────┬─────────────┘
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
    ┌─────────┐   ┌────────────┐   ┌─────────┐
    │ Register│   │Quick Join  │   │  Login  │
    └────┬────┘   │(No Account)│   └────┬────┘
         │        └────┬───────┘        │
         │             │               │
         ▼             │               ▼
    ┌──────────────┐  │         ┌──────────────┐
    │ Hash password│  │         │ Verify creds │
    │ Create user  │  │         │ Match hash   │
    └────┬─────────┘  │         └───────┬──────┘
         │            │                 │
         └────┬───────┴────────────────┬┘
              │                        │
              ▼ (Success)              ▼
         ┌─────────────────────────────────┐
         │ Generate JWT Token              │
         │ Payload:                        │
         │ - userId                        │
         │ - username                      │
         │ - exp: +7 days                  │
         └────┬────────────────────────────┘
              │
              ▼
    ┌────────────────────────────────┐
    │ Return Token to Client         │
    │ Client stores in memory        │
    │ Send with join-room event      │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ Socket Connection              │
    │ - emit: join-room with token   │
    │ - Server validates token       │
    │ - Player added to game         │
    └────────────────────────────────┘
```

---

## 🎯 Win Condition Logic

```
┌──────────────────────────────────────────────┐
│      WIN CONDITION CHECKER                   │
└──────────────────────────────────────────────┘

After each round:

    Check 1: Count Active Players
    ┌─────────────────────────────────┐
    │ Alive Count:                    │
    │ - Imposters: X                  │
    │ - Crewmates: Y                  │
    └────────┬────────────────────────┘
             │
             ▼
    ┌─────────────────────────────────┐
    │ Imposters ≥ Crewmates?          │
    └────┬──────────────────────┬─────┘
         │ YES                  │ NO
         ▼                      ▼
    ┌──────────────┐    ┌──────────────────┐
    │ Imposters    │    │ Check 2: Tasks   │
    │ Win! (50)    │    └────┬─────────────┘
    └──────────────┘         │
                             ▼
                    ┌──────────────────┐
                    │ All tasks done?  │
                    └────┬─────────┬───┘
                         │ YES     │ NO
                         ▼         ▼
                    ┌──────────────────────┐
                    │ Crewmates Win! (25)  │
                    └──────────────────────┘
                            Check 3: Imposters
                            ┌────────────────────┐
                            │ Any imposters left?│
                            └─┬──────────────┬──┘
                              │ YES          │ NO
                              ▼              ▼
                        ┌──────────┐   ┌────────────┐
                        │Continue  │   │Crewmates   │
                        │Game      │   │Win! (75)   │
                        └──────────┘   └────────────┘
```

---

## 📈 Performance Metrics

```
┌────────────────────────────────────────┐
│     SYSTEM PERFORMANCE TARGETS         │
└────────────────────────────────────────┘

Network:
├─ WebSocket Latency: <50ms
├─ Event Delivery: 100% (guaranteed)
├─ Concurrent Players: 100+ per server
└─ Messages/sec: 1000+

Server:
├─ Memory Usage: <200MB per server
├─ CPU Usage: <30% baseline
├─ Uptime: 99.5%+
└─ Response Time: <10ms

Frontend:
├─ Initial Load: <3s
├─ Render Time: <16ms (60fps)
├─ Bundle Size: <200KB
└─ Time to Interactive: <2s
```

---

## 🗂️ File Organization

```
PROJECT ROOT
│
├── Documentation (8 files)
│   ├── START_HERE.md ..................... Begin here
│   ├── README.md ......................... Overview
│   ├── SETUP.md .......................... Installation
│   ├── API.md ............................ API docs
│   ├── GUIDE.md .......................... Features
│   ├── PROJECT_SUMMARY.md ............... Architecture
│   ├── COMMANDS_REFERENCE.md ............ Commands
│   └── DELIVERABLES.md .................. What's included
│
├── Setup Scripts (2 files)
│   ├── setup.bat ......................... Windows
│   └── setup.sh .......................... Linux/Mac
│
├── Configuration
│   └── .gitignore
│
├── Backend (server/)
│   ├── package.json ...................... Dependencies
│   ├── .env .............................. Config
│   └── src/
│       ├── index.js ...................... Main
│       ├── game/
│       │   ├── gameManager.js ........... Game logic
│       │   └── playerManager.js ........ Player logic
│       └── auth/
│           ├── routes.js ............... Auth API
│           └── authMiddleware.js ....... JWT auth
│
└── Frontend (client/)
    ├── package.json ..................... Dependencies
    ├── .env .............................. Config
    └── src/
        ├── App.js ....................... Main
        ├── index.js ..................... Entry
        ├── pages/
        │   ├── Auth.js .................. Login
        │   └── RoomSelection.js ........ Rooms
        ├── components/
        │   ├── GameLobby.js ........... Lobby
        │   └── GameBoard.js ........... Game
        ├── services/
        │   └── gameService.js ......... Socket
        └── public/
            └── index.html .............. HTML
```

---

**End of Architecture & Diagrams**
