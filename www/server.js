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

function getLobbyPlayers(room) {
  return room.players.filter(p => p.inLobby !== false);
}

function removePlayerFromRooms(socketId) {
  for (const [roomCode, room] of rooms.entries()) {
    const playerIndex = room.players.findIndex(p => p.id === socketId);
    if (playerIndex !== -1) {
      const removedPlayer = room.players.splice(playerIndex, 1)[0];
      if (removedPlayer.disconnectTimer) {
        clearTimeout(removedPlayer.disconnectTimer);
        removedPlayer.disconnectTimer = null;
      }
      
      // Wenn der Host geht und noch andere da sind, wird der Nächste Host
      if (removedPlayer.isHost && room.players.length > 0) {
        const nextHost = room.players.find(p => p.inLobby !== false) || room.players[0];
        room.players.forEach(p => { p.isHost = false; });
        nextHost.isHost = true;
        room.hostId = nextHost.id;
      }

      if (room.gameState && Array.isArray(room.gameState.players)) {
        room.gameState.players = room.gameState.players.filter(p => (p.realId || p.id) !== socketId);
        if (removedPlayer.isHost && room.gameState.players.length > 0) {
          room.gameState.players[0].isHost = true;
        }
      }

      if (room.players.length === 0) {
        rooms.delete(roomCode);
      } else {
        io.to(roomCode).emit('update_players', getLobbyPlayers(room));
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
  socket.on('create_room', ({ playerName, clientId }) => {
    removePlayerFromRooms(socket.id);

    let roomCode = generateRoomCode();
    while (rooms.has(roomCode)) {
      roomCode = generateRoomCode();
    }

    const newRoom = {
      hostId: socket.id,
      phase: 'lobby',
      players: [{ id: socket.id, clientId: clientId || null, name: playerName || 'Host', isHost: true, isSetupReady: false, inLobby: true }]
    };

    rooms.set(roomCode, newRoom);
    socket.join(roomCode);

    socket.emit('room_created', { roomCode });
    io.to(roomCode).emit('update_players', getLobbyPlayers(newRoom));
  });

  socket.on('join_room', ({ roomCode, playerName, clientId }) => {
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

    room.players.push({ id: socket.id, clientId: clientId || null, name: playerName || 'Spieler', isHost: false, isSetupReady: false, inLobby: true });
    socket.join(roomCode.toUpperCase());

    socket.emit('room_joined', { roomCode: roomCode.toUpperCase() });
    io.to(roomCode.toUpperCase()).emit('update_players', getLobbyPlayers(room));
  });

  socket.on('return_to_lobby', ({ roomCode, playerName, clientId }) => {
    const code = roomCode?.toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      socket.emit('error_message', { message: 'room_not_found' });
      return;
    }

    let player = room.players.find(p => p.id === socket.id || (clientId && p.clientId === clientId));
    if (!player) {
      if (getLobbyPlayers(room).length >= 5) {
        socket.emit('error_message', { message: 'room_full' });
        return;
      }
      const hasHost = room.players.some(p => p.isHost);
      player = { id: socket.id, clientId: clientId || null, name: playerName || 'Spieler', isHost: !hasHost, isSetupReady: false, inLobby: true };
      if (!hasHost) room.hostId = socket.id;
      room.players.push(player);
    } else {
      if (player.disconnectTimer) {
        clearTimeout(player.disconnectTimer);
        player.disconnectTimer = null;
      }
      if (player.isHost) room.hostId = socket.id;
      player.id = socket.id;
      if (clientId) player.clientId = clientId;
      player.inLobby = true;
      player.isSetupReady = false;
      delete player.faceUp;
      delete player.hand;
    }

    if (!room.players.some(p => p.isHost)) {
      const nextHost = room.players.find(p => p.inLobby !== false) || room.players[0];
      if (nextHost) {
        nextHost.isHost = true;
        room.hostId = nextHost.id;
      }
    }

    room.phase = 'lobby';
    room.lastTurnCounter = -1;
    socket.join(code);

    socket.emit('returned_to_lobby', { roomCode: code, isHost: !!player.isHost });
    io.to(code).emit('update_players', getLobbyPlayers(room));
  });

  // Rejoin nach Seiten-Reload (F5 / Browser-Refresh) während eines laufenden Spiels
  socket.on('rejoin_active_game', ({ roomCode, clientId, playerName }) => {
    const code = roomCode?.toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      socket.emit('rejoin_failed');
      return;
    }

    let player = room.players.find(p => (clientId && p.clientId === clientId) || p.id === socket.id);
    if (!player && playerName) {
      player = room.players.find(p => p.name === playerName && p.disconnectTimer);
    }
    if (!player) {
      socket.emit('rejoin_failed');
      return;
    }

    if (player.disconnectTimer) {
      clearTimeout(player.disconnectTimer);
      player.disconnectTimer = null;
    }

    const oldSocketId = player.id;
    player.id = socket.id;
    if (clientId) player.clientId = clientId;
    if (player.isHost || room.hostId === oldSocketId) {
      player.isHost = true;
      room.hostId = socket.id;
    }

    if (room.gameState && Array.isArray(room.gameState.players)) {
      room.gameState.players = room.gameState.players.map(gp => {
        if (gp.realId === oldSocketId || gp.id === oldSocketId) {
          return { ...gp, id: socket.id, realId: socket.id };
        }
        return gp;
      });
    }

    socket.join(code);
    socket.emit('rejoin_success', {
      roomCode: code,
      roomPhase: room.phase,
      gameState: room.gameState || null,
      players: room.players,
      oldSocketId,
      newSocketId: socket.id
    });

    if (oldSocketId !== socket.id) {
      socket.to(code).emit('player_reconnected', {
        oldPlayerId: oldSocketId,
        newPlayerId: socket.id
      });
    }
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
    const code = roomCode?.toUpperCase();
    const room = rooms.get(code);
    if (room && room.hostId === socket.id) {
      // Spieler entfernen, die nach Spielende nicht in die Lobby zurückgekehrt sind
      const inactivePlayers = room.players.filter(p => p.inLobby === false);
      inactivePlayers.forEach(p => {
        const s = io.sockets.sockets.get(p.id);
        if (s) s.leave(code);
      });
      room.players = room.players.filter(p => p.inLobby !== false);

      room.phase = 'setup';
      room.lastTurnCounter = -1;
      room.players.forEach(p => {
        p.isSetupReady = false;
        p.inLobby = false;
      });
      io.to(code).emit('game_started', { players: room.players });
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
            if (room.gameState && Array.isArray(room.gameState.players)) {
                room.gameState.players = room.players.map(rp => {
                    const oldP = room.gameState.players.find(op => (op.realId || op.id) === rp.id);
                    return {
                        ...(oldP || {}),
                        ...rp,
                        id: rp.id,
                        realId: rp.id,
                        isBot: false,
                        finishedRank: oldP?.finishedRank ?? null,
                        faceDown: oldP?.faceDown || [],
                        faceUp: rp.faceUp || [],
                        hand: rp.hand || []
                    };
                });
                room.gameState.currentPlayerIndex = startIndex;
                room.gameState.phase = 'playing';
                room.gameState.isWaitingForOthers = false;
            }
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
      const targetCode = newState.roomCode.toUpperCase();
      const room = rooms.get(targetCode);
      if (room) {
        if (newState.phase === 'setup') {
          room.lastTurnCounter = -1;
        } else if (typeof newState.turnCounter === 'number') {
          if (room.lastTurnCounter !== undefined && newState.turnCounter <= room.lastTurnCounter) {
            return; // Doppeltes oder veraltetes State-Update blockieren
          }
          room.lastTurnCounter = newState.turnCounter;
        }
        room.gameState = {
          ...newState,
          players: Array.isArray(newState.players) ? newState.players.map(p => ({
            ...p,
            id: p.realId || p.id,
            realId: p.realId || p.id
          })) : []
        };
      }
      socket.to(targetCode).emit('gamestate_updated', newState);
    }
  });

  socket.on('game_action', (data) => {
    if (data && data.roomCode) {
      socket.to(data.roomCode.toUpperCase()).emit('action_received', data);
    }
  });

  socket.on('disconnect', () => {
    // 15 Sekunden Kulanzzeit bei Seiten-Reload (F5) oder kurzem Verbindungsabbruch
    for (const [, room] of rooms.entries()) {
      const player = room.players.find(p => p.id === socket.id);
      if (player) {
        if (player.disconnectTimer) clearTimeout(player.disconnectTimer);
        player.disconnectTimer = setTimeout(() => {
          removePlayerFromRooms(socket.id);
        }, 15000);
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Shithead Server läuft auf Port ${PORT}`);
});