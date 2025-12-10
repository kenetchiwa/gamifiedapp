import React, { useState } from 'react';
import './GameLobby.css';

const GameLobby = ({ players, onStartGame, isHost, roomId }) => {
  const [startingGame, setStartingGame] = useState(false);

  const handleStartGame = () => {
    if (startingGame) return; // Prevent multiple clicks
    
    setStartingGame(true);
    const gameConfig = {
      impostorCount: Math.max(1, Math.floor(players.length / 3)),
      maxRounds: 10,
      discussionTime: 15,
      votingTime: 10,
      taskTime: 45
    };
    onStartGame(roomId, gameConfig);
  };

  return (
    <div className="game-lobby">
      <div className="lobby-container">
        <h1>Game Lobby</h1>
        <p className="room-id">Room ID: {roomId}</p>

        <div className="players-section">
          <h2>Players ({players.length})</h2>
          <div className="players-list">
            {players.map((player) => (
              <div key={player.id} className="player-card">
                <div className="player-avatar">
                  {player.name.charAt(0).toUpperCase()}
                </div>
                <div className="player-info">
                  <p className="player-name">{player.name}</p>
                  <p className="player-status">Ready</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {isHost && (
          <button
            className="btn-start"
            onClick={handleStartGame}
            disabled={players.length < 2 || startingGame}
          >
            {startingGame ? 'Starting Game...' : `Start Game ${players.length >= 2 ? '✓' : '(Need min 2 players)'}`}
          </button>
        )}

        {!isHost && (
          <div className="waiting-message">
            <p>Waiting for host to start the game...</p>
          </div>
        )}

        <div className="game-settings">
          <h3>Game Settings</h3>
          <ul>
            <li>
              <strong>Imposters:</strong> {Math.max(1, Math.floor(players.length / 3))}
            </li>
            <li>
              <strong>Max Rounds:</strong> 10
            </li>
            <li>
              <strong>Discussion Time:</strong> 15s
            </li>
            <li>
              <strong>Voting Time:</strong> 10s
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default GameLobby;
