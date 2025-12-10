import React, { useState, useEffect } from 'react';
import gameService from '../services/gameService';
import './GameBoard.css';

const GameBoard = ({ roomId, playerName, gameState, players }) => {
  const [chatMessages, setChatMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [gamePhase, setGamePhase] = useState('task'); // task, discussion, voting
  const [playerRole, setPlayerRole] = useState(null);
  const [timeLeft, setTimeLeft] = useState(45);
  const [votedPlayers, setVotedPlayers] = useState(new Set());

  useEffect(() => {
    // Find current player's role
    const currentPlayer = players.find(p => p.name === playerName);
    if (currentPlayer) {
      setPlayerRole(currentPlayer.role);
    }
  }, [players, playerName]);

  useEffect(() => {
    // Listen for messages
    const handleMessage = (data) => {
      setChatMessages(prev => [...prev, data]);
    };

    // Listen for action updates
    const handleActionRecorded = (data) => {
      console.log('Action recorded:', data);
    };

    gameService.onMessageReceived(handleMessage);
    gameService.onActionRecorded(handleActionRecorded);

    return () => {
      gameService.offEvent('message-received', handleMessage);
      gameService.offEvent('action-recorded', handleActionRecorded);
    };
  }, []);

  // Timer for game phases
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Phase transition would happen here
          return 45; // Reset timer
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gamePhase]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageInput.trim()) {
      gameService.sendMessage(roomId, messageInput, playerName);
      setChatMessages(prev => [...prev, { playerName, message: messageInput }]);
      setMessageInput('');
    }
  };

  const handleVote = (targetPlayerId) => {
    if (!votedPlayers.has(targetPlayerId)) {
      gameService.vote(roomId, targetPlayerId);
      setVotedPlayers(prev => new Set([...prev, targetPlayerId]));
    }
  };

  const handleCompleteTask = () => {
    if (playerRole === 'crewmate') {
      gameService.completeTask(roomId, `task-${Date.now()}`);
      setChatMessages(prev => [...prev, { playerName, message: `${playerName} completed a task!` }]);
    }
  };

  const alivePlayers = players.filter(p => p.alive !== false);
  const deadPlayers = players.filter(p => p.alive === false);

  return (
    <div className="game-board">
      <div className="game-header">
        <div className="header-left">
          <h1>Room {roomId}</h1>
          <div className="role-badge" style={{
            backgroundColor: playerRole === 'imposter' ? '#ff6b6b' : '#51cf66',
            color: 'white'
          }}>
            {playerRole ? playerRole.toUpperCase() : 'SPECTATOR'}
          </div>
        </div>
        <div className="game-stats">
          <span>Round: {gameState?.round || 1}</span>
          <span>Alive: {alivePlayers.length}/{players.length}</span>
          <span>Phase: {gamePhase.toUpperCase()}</span>
          <span>Time: {timeLeft}s</span>
        </div>
      </div>

      <div className="game-content">
        <div className="game-main">
          <div className="game-area">
            {gamePhase === 'task' && playerRole === 'crewmate' && (
              <div className="task-area">
                <h2>🎯 Task Phase</h2>
                <p>Complete tasks to help your team win!</p>
                <button className="btn-action btn-primary" onClick={handleCompleteTask}>
                  ✓ Complete Task
                </button>
                <div className="task-info">
                  <p>Tasks Completed: {gameState?.completedTasks || 0}</p>
                </div>
              </div>
            )}

            {gamePhase === 'task' && playerRole === 'imposter' && (
              <div className="imposter-area">
                <h2>🎭 Sabotage Phase</h2>
                <p>Sabotage crewmate tasks and deceive others!</p>
                <button className="btn-action btn-danger" disabled>
                  (Sabotage Coming Soon)
                </button>
              </div>
            )}

            {gamePhase === 'discussion' && (
              <div className="discussion-area">
                <h2>💬 Discussion Phase</h2>
                <p>Find the imposters! Use the chat to discuss and vote.</p>
              </div>
            )}

            {gamePhase === 'voting' && (
              <div className="voting-area">
                <h2>🗳️ Voting Phase</h2>
                <p>Vote to eliminate a player:</p>
                <div className="voting-buttons">
                  {alivePlayers.map(player => (
                    <button
                      key={player.id}
                      className={`vote-btn ${votedPlayers.has(player.id) ? 'voted' : ''}`}
                      onClick={() => handleVote(player.id)}
                      disabled={votedPlayers.has(player.id) || player.name === playerName}
                    >
                      {player.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="players-info">
            <h3>👥 Players ({alivePlayers.length})</h3>
            <div className="players-grid">
              {alivePlayers.map(player => (
                <div
                  key={player.id}
                  className={`player-item alive ${player.name === playerName ? 'current-player' : ''}`}
                >
                  <div className="player-badge">
                    {player.name.charAt(0).toUpperCase()}
                  </div>
                  <p className="player-name-short">{player.name}</p>
                  {player.name === playerName && <p className="player-role">{playerRole || 'Loading'}</p>}
                </div>
              ))}
            </div>

            {deadPlayers.length > 0 && (
              <>
                <h3>💀 Dead ({deadPlayers.length})</h3>
                <div className="players-grid">
                  {deadPlayers.map(player => (
                    <div key={player.id} className="player-item dead">
                      <div className="player-badge">
                        {player.name.charAt(0).toUpperCase()}
                      </div>
                      <p className="player-name-short">{player.name}</p>
                      <p className="player-status">DEAD</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="chat-panel">
          <div className="chat-header">
            <h3>💬 Chat</h3>
          </div>
          <div className="chat-messages">
            {chatMessages.length === 0 ? (
              <div className="chat-empty">No messages yet...</div>
            ) : (
              chatMessages.map((msg, idx) => (
                <div key={idx} className="chat-message">
                  <strong>{msg.playerName}:</strong> {msg.message}
                </div>
              ))
            )}
          </div>
          <form onSubmit={handleSendMessage} className="chat-input-form">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type a message..."
              className="chat-input"
            />
            <button type="submit" className="btn-send">Send</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GameBoard;
