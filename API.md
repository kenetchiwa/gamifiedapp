# API Documentation

## Base URLs
- **Backend API**: `http://localhost:5000/api`
- **WebSocket Server**: `http://localhost:5000`

## Authentication Endpoints

### Register User
```
POST /api/auth/register
```

**Request Body:**
```json
{
  "username": "string (required)",
  "password": "string (required)",
  "email": "string (optional)"
}
```

**Response (200):**
```json
{
  "success": true,
  "userId": "uuid",
  "username": "string",
  "token": "jwt-token"
}
```

**Error (400):**
```json
{
  "error": "Username already exists"
}
```

---

### Login User
```
POST /api/auth/login
```

**Request Body:**
```json
{
  "username": "string (required)",
  "password": "string (required)"
}
```

**Response (200):**
```json
{
  "success": true,
  "userId": "uuid",
  "username": "string",
  "token": "jwt-token"
}
```

**Error (401):**
```json
{
  "error": "Invalid credentials"
}
```

---

### Quick Join (No Account)
```
POST /api/auth/quick-join
```

**Request Body:**
```json
{
  "username": "string (required)"
}
```

**Response (200):**
```json
{
  "success": true,
  "userId": "uuid",
  "username": "string",
  "token": "jwt-token"
}
```

---

### Health Check
```
GET /api/health
```

**Response (200):**
```json
{
  "status": "Server is running",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

---

## WebSocket Events

### Client → Server Events

#### Join Room
**Event Name:** `join-room`

**Data:**
```javascript
{
  roomId: "string",      // Room identifier
  playerName: "string",  // Player's display name
  token: "string"        // JWT token
}
```

**Example:**
```javascript
socket.emit('join-room', {
  roomId: 'ABC123',
  playerName: 'John Doe',
  token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
});
```

---

#### Start Game
**Event Name:** `start-game`

**Data:**
```javascript
{
  roomId: "string",
  gameConfig: {
    impostorCount: number,      // Number of imposters
    maxRounds: number,          // Maximum rounds
    discussionTime: number,     // Discussion phase duration (seconds)
    votingTime: number,         // Voting phase duration (seconds)
    taskTime: number,           // Task completion time (seconds)
    gameMode: "string"          // 'standard' or 'custom'
  }
}
```

**Example:**
```javascript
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
```

---

#### Player Action
**Event Name:** `player-action`

**Data:**
```javascript
{
  roomId: "string",
  actionType: "string",        // 'completeTask', 'report', 'kill', 'vent', etc.
  targetPlayerId: "string|null",
  details: {
    // Action-specific details
    taskId: "string"           // For 'completeTask' actions
  }
}
```

**Supported Action Types:**
- `completeTask` - Complete a task
- `report` - Report a dead body
- `kill` - Eliminate another player (Imposter only)
- `vent` - Use ventilation system (Imposter only)
- `sabotage` - Trigger a sabotage (Imposter only)

**Example:**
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
```

---

#### Vote to Eliminate Player
**Event Name:** `vote`

**Data:**
```javascript
{
  roomId: "string",
  votedPlayerId: "string"      // ID of player to vote for elimination
}
```

**Example:**
```javascript
socket.emit('vote', {
  roomId: 'ABC123',
  votedPlayerId: 'suspected-imposter-id'
});
```

---

#### Send Chat Message
**Event Name:** `send-message`

**Data:**
```javascript
{
  roomId: "string",
  message: "string",           // Message content
  playerName: "string"         // Sender's name
}
```

**Example:**
```javascript
socket.emit('send-message', {
  roomId: 'ABC123',
  message: 'I saw them near the vent!',
  playerName: 'John Doe'
});
```

---

#### Leave Room
**Event Name:** `leave-room`

**Data:**
```javascript
{
  roomId: "string"
}
```

**Example:**
```javascript
socket.emit('leave-room', {
  roomId: 'ABC123'
});
```

---

### Server → Client Events

#### Player Joined Room
**Event Name:** `player-joined`

**Data:**
```javascript
{
  players: [
    {
      id: "string",
      name: "string",
      role: "string|null",
      alive: boolean,
      joinedAt: "ISO string"
    }
  ],
  message: "string"            // Join notification message
}
```

---

#### Game Started
**Event Name:** `game-started`

**Data:**
```javascript
{
  gameState: {
    gameId: "string",
    status: "string",          // 'ongoing', 'discussion', 'voting', 'ended'
    round: number,
    maxRounds: number,
    impostorCount: number,
    completedTasks: number,
    eliminations: []
  },
  players: [
    {
      id: "string",
      name: "string",
      role: "string",           // 'imposter' or 'crewmate'
      alive: boolean
    }
  ]
}
```

---

#### Player Left Room
**Event Name:** `player-left`

**Data:**
```javascript
{
  players: [
    {
      id: "string",
      name: "string",
      alive: boolean
    }
  ],
  message: "string"            // Leave notification message
}
```

---

#### Action Recorded
**Event Name:** `action-recorded`

**Data:**
```javascript
{
  action: {
    id: "string",
    playerId: "string",
    actionType: "string",
    targetPlayerId: "string|null",
    details: object,
    timestamp: "ISO string",
    round: number
  },
  gameState: {
    status: "string",
    round: number,
    completedTasks: number
  }
}
```

---

#### Vote Recorded
**Event Name:** `vote-recorded`

**Data:**
```javascript
{
  votes: {
    "voterId": "votedPlayerId",
    // ... more votes
  },
  voteCount: number            // Total votes received
}
```

---

#### Voting Complete
**Event Name:** `voting-complete`

**Data:**
```javascript
{
  eliminatedPlayer: "string",  // ID of eliminated player
  gameState: {
    status: "string",
    round: number,
    eliminations: [
      {
        playerId: "string",
        round: number,
        method: "voting",
        timestamp: "ISO string"
      }
    ]
  }
}
```

---

#### Message Received
**Event Name:** `message-received`

**Data:**
```javascript
{
  playerName: "string",
  message: "string",
  timestamp: "ISO string"
}
```

---

#### Error Occurred
**Event Name:** `error`

**Data:**
```javascript
{
  message: "string"            // Error description
}
```

---

## Game State Object

```javascript
{
  gameId: "uuid",
  roomId: "string",
  startTime: "ISO string",
  status: "ongoing|discussion|voting|ended",
  round: number,
  maxRounds: number,
  imposters: ["player-id-1", "player-id-2"],
  impostorCount: number,
  tasks: [],
  completedTasks: number,
  votes: {
    "voterId": "votedPlayerId"
  },
  actions: [
    {
      id: "uuid",
      playerId: "string",
      actionType: "string",
      targetPlayerId: "string|null",
      timestamp: "ISO string",
      round: number
    }
  ],
  eliminations: [
    {
      playerId: "string",
      round: number,
      method: "voting|kill|disconnect",
      timestamp: "ISO string"
    }
  ],
  config: {
    discussionTime: number,
    votingTime: number,
    taskTime: number,
    gameMode: "string"
  }
}
```

---

## Player Object

```javascript
{
  id: "uuid",
  name: "string",
  role: "imposter|crewmate|null",
  alive: boolean,
  tasks: ["task-id-1", "task-id-2"],
  completedTasks: ["task-id-1"],
  joinedAt: "ISO string",
  stats: {
    gamesPlayed: number,
    wins: number,
    impostorWins: number,
    crewmateWins: number
  }
}
```

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Invalid or missing authentication |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server error |

---

## Rate Limiting

Currently no rate limiting is implemented. For production, consider implementing:
- 100 requests per minute per IP
- 10 concurrent connections per user

---

## Authentication

All WebSocket events (except initial connection) require:
1. Valid JWT token in `join-room` event
2. Token should be included with every significant action
3. Tokens expire after 7 days

Include token in Authorization header:
```
Authorization: Bearer <jwt-token>
```

---

## Examples

### Complete Game Flow Example

```javascript
// 1. Authenticate
const authResponse = await fetch('/api/auth/quick-join', {
  method: 'POST',
  body: JSON.stringify({ username: 'Player1' })
});
const { token } = await authResponse.json();

// 2. Connect to Socket
const socket = io('http://localhost:5000');

// 3. Join Room
socket.emit('join-room', {
  roomId: 'ABC123',
  playerName: 'Player1',
  token: token
});

// 4. Listen for game start
socket.on('game-started', (data) => {
  console.log('Game started!', data.gameState);
});

// 5. Perform actions
socket.emit('player-action', {
  roomId: 'ABC123',
  actionType: 'completeTask',
  targetPlayerId: null,
  details: { taskId: 'task-001' }
});

// 6. Vote
socket.emit('vote', {
  roomId: 'ABC123',
  votedPlayerId: 'suspicious-player-id'
});

// 7. Chat
socket.emit('send-message', {
  roomId: 'ABC123',
  message: 'Guys, I saw them!',
  playerName: 'Player1'
});

// 8. Leave
socket.emit('leave-room', { roomId: 'ABC123' });
```

---

## Testing the API

### Using cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password123"}'

# Health Check
curl http://localhost:5000/api/health
```

### Using Postman

1. Create new HTTP request
2. Select POST method
3. Enter URL: `http://localhost:5000/api/auth/register`
4. Set Header: `Content-Type: application/json`
5. Enter Body:
```json
{
  "username": "testuser",
  "password": "password123"
}
```

---

## Support

For API issues or questions, please refer to the main README.md or create an issue in the repository.
