import React, { useState, useEffect } from 'react';
import gameService from '../services/gameService';
import './RoomSelection.css';

const RoomSelection = ({ playerName, onJoinRoom }) => {
  const [roomId, setRoomId] = useState('');
  const [newRoomId, setNewRoomId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateRoomId = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handleCreateRoom = async () => {
    const id = generateRoomId();
    setNewRoomId(id);
  };

  const handleJoinRoom = async (id) => {
    if (!id.trim()) {
      setError('Please enter a room ID');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await gameService.connect();
      onJoinRoom(id.toUpperCase(), playerName);
    } catch (err) {
      setError(err.message || 'Failed to join room');
      setLoading(false);
    }
  };

  return (
    <div className="room-selection">
      <div className="room-container">
        <h1>Join or Create a Room</h1>
        <p className="welcome">Welcome, <strong>{playerName}</strong>!</p>

        <div className="room-options">
          {/* Create Room */}
          <div className="option create-room">
            <h2>Create New Room</h2>
            <p>Start a new game and invite friends</p>
            {newRoomId ? (
              <div className="room-created">
                <p className="room-id-display">Room ID: <strong>{newRoomId}</strong></p>
                <p className="room-info">Share this ID with your friends!</p>
                <button
                  className="btn-join-created"
                  onClick={() => handleJoinRoom(newRoomId)}
                  disabled={loading}
                >
                  {loading ? 'Joining...' : 'Join This Room'}
                </button>
              </div>
            ) : (
              <button
                className="btn-create"
                onClick={handleCreateRoom}
                disabled={loading}
              >
                Create Room
              </button>
            )}
          </div>

          {/* Join Room */}
          <div className="option join-room">
            <h2>Join Existing Room</h2>
            <p>Enter a room ID to join</p>
            <div className="room-input-group">
              <input
                type="text"
                placeholder="Enter Room ID (e.g., ABC123)"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                className="room-input"
                disabled={loading}
              />
              <button
                className="btn-join"
                onClick={() => handleJoinRoom(roomId)}
                disabled={loading || !roomId.trim()}
              >
                {loading ? 'Joining...' : 'Join Room'}
              </button>
            </div>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="room-tips">
          <h3>Game Tips</h3>
          <ul>
            <li>Create a room to be the host</li>
            <li>Share the room ID with friends to play together</li>
            <li>Minimum 2 players required to start a game</li>
            <li>The host controls when the game starts</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RoomSelection;
