const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  pingTimeout: 10000,
  pingInterval: 5000
});

app.use(express.static(path.join(__dirname, '')));

// Raum-Speicher: roomCode -> { hostId, players: [{ id, name, isHost, isSetupReady, faceUp, hand }] }
const rooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function removePlayerFromRooms(socketId) {
  for (const [roomCode, room] of rooms.entries()) {
    const playerIndex = room.players.findIndex(p => p.id === socketId);
    if (playerIndex !== -1) {
      const removedPlayer = room.players.splice(playerIndex, 1)[0];
      
      // Wenn der Host geht und noch andere da sind, wird der Nächste Host
      if (removedPlayer.isHost && room.players.length > 0) {
        room.players[0].isHost = true;
        room.hostId = room.players[0].id;
      }

      if (room.players.length === 0) {
        rooms.delete(roomCode);
      } else {
        io.to(roomCode).emit('update_players', room.players);
        io.to(roomCode).emit('player_left_game', { playerId: socketId, name: removedPlayer.name });
        
        const allReady = room.players.every(p => p.isSetupReady);
        if (room.phase === 'setup' && allReady && room.players.length > 1) {
            room.phase = 'playing';
            room.players.forEach(p => { p.isSetupReady = false; });
            const startIndex = Math.floor(Math.random() * room.players.length);
            io.to(roomCode).emit('all_setup_ready', {
                players: room.players,
                startIndex: startIndex
            });
        }
      }
    }
  }
}

io.on('connection', (socket) => {
  socket.on('create_room', ({ playerName }) => {
    removePlayerFromRooms(socket.id);

    let roomCode = generateRoomCode();
    while (rooms.has(roomCode)) {
      roomCode = generateRoomCode();
    }

    const newRoom = {
      hostId: socket.id,
      phase: 'lobby',
      players: [{ id: socket.id, name: playerName || 'Host', isHost: true, isSetupReady: false }]
    };

    rooms.set(roomCode, newRoom);
    socket.join(roomCode);

    socket.emit('room_created', { roomCode });
    io.to(roomCode).emit('update_players', newRoom.players);
  });

  socket.on('join_room', ({ roomCode, playerName }) => {
    removePlayerFromRooms(socket.id);

    const room = rooms.get(roomCode?.toUpperCase());
    if (!room) {
      socket.emit('error_message', { message: 'room_not_found' });
      return;
    }

    if (room.players.length >= 5) {
      socket.emit('error_message', { message: 'room_full' });
      return;
    }

    room.players.push({ id: socket.id, name: playerName || 'Spieler', isHost: false, isSetupReady: false });
    socket.join(roomCode.toUpperCase());

    socket.emit('room_joined', { roomCode: roomCode.toUpperCase() });
    io.to(roomCode.toUpperCase()).emit('update_players', room.players);
  });

  // HIER GEFIXT: Timeout Kick Funktion (Manuelles Kick wurde komplett entfernt)
  socket.on('kick_timeout', ({ roomCode, playerId }) => {
    const room = rooms.get(roomCode?.toUpperCase());
    if (room) {
      const removed = room.players.find(p => p.id === playerId);
      if (!removed) return;

      io.to(playerId).emit('kicked_inactivity');
      const targetSocket = io.sockets.sockets.get(playerId);
      if (targetSocket) targetSocket.leave(roomCode.toUpperCase());

      room.players = room.players.filter(p => p.id !== playerId);
      
      if (removed.isHost && room.players.length > 0) {
        room.players[0].isHost = true;
        room.hostId = room.players[0].id;
      }

      if (room.players.length === 0) {
        rooms.delete(roomCode.toUpperCase());
      } else {
        io.to(roomCode.toUpperCase()).emit('update_players', room.players);
        io.to(roomCode.toUpperCase()).emit('player_left_game', { playerId: playerId, name: removed.name || "Ein Spieler", reason: 'timeout' });
      }
    }
  });

  socket.on('start_game', ({ roomCode }) => {
    const room = rooms.get(roomCode?.toUpperCase());
    if (room && room.hostId === socket.id) {
      room.phase = 'setup';
      room.players.forEach(p => { p.isSetupReady = false; });
      io.to(roomCode.toUpperCase()).emit('game_started', { players: room.players });
    }
  });

  socket.on('setup_ready', ({ roomCode, faceUpCards, handCards }) => {
    const room = rooms.get(roomCode?.toUpperCase());
    if (room) {
        const player = room.players.find(p => p.id === socket.id);
        if (player) {
            player.isSetupReady = true;
            player.faceUp = faceUpCards;
            player.hand = handCards;
        }
        
        const allReady = room.players.every(p => p.isSetupReady);
        if (allReady && room.players.length > 1) { 
            room.phase = 'playing';
            room.players.forEach(p => { p.isSetupReady = false; });
            const startIndex = Math.floor(Math.random() * room.players.length);
            io.to(roomCode.toUpperCase()).emit('all_setup_ready', {
                players: room.players,
                startIndex: startIndex
            });
        }
    }
  });

  socket.on('leave_lobby', () => {
    removePlayerFromRooms(socket.id);
  });

  socket.on('update_gamestate', ({ newState }) => {
    if (newState && newState.roomCode) {
      socket.to(newState.roomCode).emit('gamestate_updated', newState);
    }
  });

  socket.on('game_action', (data) => {
    if (data && data.roomCode) {
      socket.to(data.roomCode).emit('action_received', data);
    }
  });

  socket.on('disconnect', () => {
    removePlayerFromRooms(socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Shithead Server läuft auf Port ${PORT}`);
});