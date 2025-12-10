import React, { useState, useEffect } from 'react';
import Auth from './pages/Auth';
import RoomSelection from './pages/RoomSelection';
import GameLobby from './components/GameLobby';
import GameBoard from './components/GameBoard';
import gameService from './services/gameService';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('auth');
  const [playerInfo, setPlayerInfo] = useState(null);
  const [roomId, setRoomId] = useState(null);
  const [roomPlayers, setRoomPlayers] = useState([]);
  const [gameState, setGameState] = useState(null);
  const [isHost, setIsHost] = useState(false);

  // Set up event listeners once when component mounts
  useEffect(() => {
    // This will be called after socket connects
    const setupListeners = () => {
      // Only set up listeners once
      if (gameService.listenersSetup) {
        return;
      }

      gameService.listenersSetup = true;

      gameService.onPlayerJoined((data) => {
        console.log('Event: player-joined', data.players);
        setRoomPlayers(data.players);
      });

      gameService.onGameStarted((data) => {
        console.log('Event: game-started', data);
        setGameState(data.gameState);
        setRoomPlayers(data.players);
        setCurrentPage('game-board');
      });

      gameService.onPlayerLeft((data) => {
        console.log('Event: player-left', data.players);
        setRoomPlayers(data.players);
      });
    };

    // Set up listeners after a short delay to ensure socket is ready
    const timer = setTimeout(setupListeners, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleAuthenticate = (authData) => {
    setPlayerInfo({
      userId: authData.userId,
      username: authData.username,
      token: authData.token
    });
    setCurrentPage('room-selection');
  };

  const handleJoinRoom = async (room, playerName) => {
    try {
      setRoomId(room);

      // Join the room - this now returns players in the response
      const joinResponse = await gameService.joinRoom(room, playerName, playerInfo.token);
      
      // Set initial room players from the join response
      if (joinResponse?.players) {
        setRoomPlayers(joinResponse.players);
      }
      
      setIsHost(true); // First player to join is host
      setCurrentPage('game-lobby');
    } catch (error) {
      console.error('Error joining room:', error);
      alert('Failed to join room: ' + error.message);
    }
  };

  const handleStartGame = (room, gameConfig) => {
    gameService.startGame(room, gameConfig);
  };

  const handleLogout = () => {
    gameService.disconnect();
    setPlayerInfo(null);
    setRoomId(null);
    setRoomPlayers([]);
    setGameState(null);
    setCurrentPage('auth');
  };

  return (
    <div className="app">
      {currentPage === 'auth' && (
        <Auth onAuthenticate={handleAuthenticate} />
      )}

      {currentPage === 'room-selection' && playerInfo && (
        <RoomSelection
          playerName={playerInfo.username}
          onJoinRoom={handleJoinRoom}
        />
      )}

      {currentPage === 'game-lobby' && roomId && (
        <div className="with-navbar">
          <nav className="navbar">
            <h2>{playerInfo.username} in Room {roomId}</h2>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </nav>
          <GameLobby
            players={roomPlayers}
            onStartGame={handleStartGame}
            isHost={isHost}
            roomId={roomId}
          />
        </div>
      )}

      {currentPage === 'game-board' && roomId && gameState && (
        <div className="with-navbar">
          <nav className="navbar">
            <h2>Room {roomId} - {playerInfo.username}</h2>
            <button onClick={handleLogout} className="btn-logout">Leave Game</button>
          </nav>
          <GameBoard
            roomId={roomId}
            playerName={playerInfo.username}
            gameState={gameState}
            players={roomPlayers}
          />
        </div>
      )}
    </div>
  );
}

export default App;
