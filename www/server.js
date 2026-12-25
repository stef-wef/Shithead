const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  pingTimeout: 20000,
  pingInterval: 25000
});

app.use(express.static(path.join(__dirname, '')));

// Leichtgewichtiger Status-Endpunkt für die Server-Anzeige im Frontend
app.get('/api/status', (_req, res) => {
  res.json({
    ok: true,
    rooms: getPublicRoomList().length,
    clients: io.engine ? io.engine.clientsCount : 0,
    uptime: Math.floor(process.uptime())
  });
});

// Live-Serverliste für das Multiplayer-Overlay (Private Codes werden NIEMALS preisgegeben)
app.get('/api/rooms', (_req, res) => {
  res.json({
    ok: true,
    rooms: getPublicRoomList()
  });
});

// Raum-Speicher: roomCode -> { hostId, phase, isPublic, lobbyName, createdAt, lastTurnCounter, gameState, players: [...] }
const rooms = new Map();
const MAX_PLAYERS = 5;
// Kulanzzeit nach einem Verbindungsabbruch (Lobby und Spiel), bevor der Platz frei wird
const DISCONNECT_GRACE_MS = 15000;

function isPlayerConnected(player) {
  return !!player && !player.disconnectTimer && io.sockets.sockets.has(player.id);
}

function getPublicRoomList() {
  const list = [];
  for (const [code, room] of rooms.entries()) {
    if (!room || !Array.isArray(room.players) || room.players.length === 0) continue;
    if (!room.players.some(isPlayerConnected)) continue; // Geister-Räume nicht anzeigen
    const host = room.players.find(p => p.isHost) || room.players[0];
    const isPublic = room.isPublic !== false;
    const lobbyPlayersCount = room.phase === 'lobby' ? getLobbyPlayers(room).length : room.players.length;
    list.push({
      id: isPublic ? code : `priv_${code.charCodeAt(0)}_${room.createdAt || 0}`,
      roomCode: isPublic ? code : null,
      hostName: host ? host.name : 'Host',
      lobbyName: room.lobbyName || `Lobby by ${host ? host.name : 'Host'}`,
      playerCount: lobbyPlayersCount,
      maxPlayers: MAX_PLAYERS,
      isPublic,
      phase: room.phase || 'lobby',
      createdAt: room.createdAt || 0
    });
  }
  // Sortierung: Offene öffentliche Lobbys zuerst, dann offene private, dann laufende Spiele
  list.sort((a, b) => {
    const score = (r) => (r.phase === 'lobby' ? (r.isPublic ? 0 : 1) : 2);
    const diff = score(a) - score(b);
    if (diff !== 0) return diff;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
  return list;
}

function broadcastRoomList() {
  io.emit('rooms_updated', getPublicRoomList());
}

function normalizeRoomCode(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

function sanitizePlayerName(raw, fallback = 'Spieler') {
  const cleaned = String(raw || '').trim().slice(0, 20);
  return cleaned || fallback;
}

// 'cid_fallback' teilen sich alle Browser ohne sessionStorage -> taugt nicht zur Wiedererkennung
function sanitizeClientId(raw) {
  if (typeof raw !== 'string' || !raw || raw === 'cid_fallback') return null;
  return raw.slice(0, 64);
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function getLobbyPlayers(room) {
  return room.players
    .filter(p => p.inLobby !== false)
    .map(p => ({
      id: p.id,
      name: p.name,
      isHost: !!p.isHost,
      isSetupReady: !!p.isSetupReady,
      inLobby: p.inLobby !== false,
      connected: isPlayerConnected(p)
    }));
}

function clearPlayerTimer(player) {
  if (player && player.disconnectTimer) {
    clearTimeout(player.disconnectTimer);
    player.disconnectTimer = null;
  }
}

function reassignHostIfNeeded(room) {
  if (!room || room.players.length === 0) return null;
  let currentHost = room.players.find(p => p.isHost);
  if (!currentHost) {
    currentHost = room.players.find(p => p.inLobby !== false && isPlayerConnected(p))
      || room.players.find(p => p.inLobby !== false)
      || room.players[0];
    room.players.forEach(p => { p.isHost = false; });
    currentHost.isHost = true;
  }
  room.hostId = currentHost.id;

  if (room.gameState && Array.isArray(room.gameState.players)) {
    room.gameState.players.forEach(gp => {
      gp.isHost = ((gp.realId || gp.id) === currentHost.id);
    });
  }
  return currentHost;
}

// Veraltete Socket-IDs (vor einem Reconnect) auf die aktuelle ID auflösen
function resolvePlayerId(room, id) {
  let current = id;
  for (let i = 0; i < 50 && room.idAliases && room.idAliases.has(current); i++) {
    current = room.idAliases.get(current);
  }
  return current;
}

// Bestehendem Spieler nach einem Reconnect die neue Socket-ID geben. Liefert die alte ID zurück.
function reseatPlayer(code, room, player, socket, clientId) {
  clearPlayerTimer(player);
  const oldId = player.id;
  player.id = socket.id;
  if (clientId) player.clientId = clientId;
  if (player.isHost || room.hostId === oldId) {
    player.isHost = true;
    room.hostId = socket.id;
  }

  if (oldId !== socket.id) {
    if (!room.idAliases) room.idAliases = new Map();
    room.idAliases.set(oldId, socket.id);
    const oldSocket = io.sockets.sockets.get(oldId);
    if (oldSocket) oldSocket.leave(code);

    if (room.gameState && Array.isArray(room.gameState.players)) {
      room.gameState.players = room.gameState.players.map(gp => (
        (gp.realId === oldId || gp.id === oldId)
          ? { ...gp, id: socket.id, realId: socket.id, isHost: !!player.isHost }
          : gp
      ));
    }
  }
  socket.join(code);
  return oldId;
}

function removePlayerFromGameState(room, socketId) {
  if (!room.gameState || !Array.isArray(room.gameState.players)) return;

  const leftIndex = room.gameState.players.findIndex(p => (p.realId || p.id) === socketId);
  if (leftIndex === -1) return;

  room.gameState.players.splice(leftIndex, 1);

  if (room.gameState.players.length > 0) {
    if (leftIndex < room.gameState.currentPlayerIndex) {
      room.gameState.currentPlayerIndex -= 1;
    } else if (leftIndex === room.gameState.currentPlayerIndex) {
      room.gameState.currentPlayerIndex = room.gameState.currentPlayerIndex % room.gameState.players.length;
      let failsafe = 0;
      while (
        room.gameState.players[room.gameState.currentPlayerIndex]?.finishedRank &&
        failsafe < room.gameState.players.length
      ) {
        room.gameState.currentPlayerIndex = (room.gameState.currentPlayerIndex + 1) % room.gameState.players.length;
        failsafe++;
      }
    }

    const activePlayers = room.gameState.players.filter(pl => !pl.finishedRank);
    if (room.phase === 'playing' && activePlayers.length <= 1) {
      room.phase = 'finished';
      room.gameState.phase = 'finished';
      if (activePlayers.length === 1) {
        // Höchster vergebener Rang + 1: bleibt eindeutig, auch wenn ein Platzierter gegangen ist
        activePlayers[0].finishedRank = Math.max(0, ...room.gameState.players.map(pl => Number(pl.finishedRank) || 0)) + 1;
      }
    }
  }
}

function finalizeSetupIfAllReady(code, room) {
  if (room.phase !== 'setup') return;
  const allReady = room.players.length > 1 && room.players.every(p => p.isSetupReady);
  if (!allReady) return;

  room.phase = 'playing';
  room.lastTurnCounter = -1;
  room.players.forEach(p => { p.isSetupReady = false; });

  const startIndex = Math.floor(Math.random() * room.players.length);
  const starterName = room.players[startIndex]?.name || 'Spieler';

  const cleanPlayers = room.players.map(p => ({
    id: p.id,
    name: p.name,
    isHost: !!p.isHost,
    isSetupReady: false,
    faceUp: p.faceUp || [],
    hand: p.hand || []
  }));

  if (room.gameState && Array.isArray(room.gameState.players)) {
    room.gameState.players = room.players.map(rp => {
      const oldP = room.gameState.players.find(op => (op.realId || op.id) === rp.id);
      return {
        ...(oldP || {}),
        id: rp.id,
        realId: rp.id,
        name: rp.name,
        isHost: !!rp.isHost,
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
    room.gameState.turnCounter = 0;
    const prevHistory = Array.isArray(room.gameState.history) ? room.gameState.history : [];
    const starterEntry = `${starterName} ${room.gameState.language === 'en' ? 'starts!' : 'fängt an!'}`;
    if (prevHistory[0] !== starterEntry) {
      room.gameState.history = [starterEntry, ...prevHistory];
    }
  }

  io.to(code).emit('all_setup_ready', {
    roomCode: code,
    players: cleanPlayers,
    startIndex: startIndex
  });
}

function removePlayerFromRooms(socketId, reason = 'left') {
  for (const [roomCode, room] of rooms.entries()) {
    const playerIndex = room.players.findIndex(p => p.id === socketId);
    if (playerIndex === -1) continue;

    const removedPlayer = room.players.splice(playerIndex, 1)[0];
    clearPlayerTimer(removedPlayer);
    const activeSock = io.sockets.sockets.get(socketId);
    if (activeSock) activeSock.leave(roomCode);

    removePlayerFromGameState(room, socketId);
    reassignHostIfNeeded(room);

    if (room.players.length === 0) {
      rooms.delete(roomCode);
      broadcastRoomList();
      continue;
    }

    io.to(roomCode).emit('update_players', getLobbyPlayers(room));
    io.to(roomCode).emit('player_left_game', {
      playerId: socketId,
      name: removedPlayer.name,
      reason
    });

    finalizeSetupIfAllReady(roomCode, room);
    broadcastRoomList();
  }
}

function emitRoomStateToLobby(code, room) {
  io.to(code).emit('update_players', getLobbyPlayers(room));
  broadcastRoomList();
}

io.on('connection', (socket) => {
  // Kaputte Payloads (null, Text, fehlend) dürfen den Server nie abstürzen lassen
  const onEvent = (event, handler) => {
    socket.on(event, (payload, ack) => {
      const callback = typeof payload === 'function' ? payload : ack;
      const data = payload && typeof payload === 'object' ? payload : {};
      try {
        handler(data, callback);
      } catch (err) {
        console.error(`Fehler bei Event "${event}":`, err);
      }
    });
  };

  // Ping-Messung für Live-Latenz im Multiplayer-Overlay
  onEvent('ping_check', (_payload, callback) => {
    if (typeof callback === 'function') {
      callback({
        ok: true,
        rooms: getPublicRoomList().length,
        clients: io.engine ? io.engine.clientsCount : 0
      });
    }
  });

  // Live-Serverliste abfragen
  onEvent('get_rooms', (_payload, callback) => {
    const list = getPublicRoomList();
    if (typeof callback === 'function') {
      callback({ ok: true, rooms: list });
    } else {
      socket.emit('rooms_updated', list);
    }
  });

  // Host kann Sichtbarkeit (Öffentlich / Privat) live in der Lobby umschalten
  onEvent('set_room_visibility', ({ roomCode, isPublic }) => {
    const code = normalizeRoomCode(roomCode);
    const room = rooms.get(code);
    if (!room || room.hostId !== socket.id) return;
    room.isPublic = !!isPublic;
    io.to(code).emit('room_visibility_updated', { roomCode: code, isPublic: room.isPublic });
    broadcastRoomList();
  });

  onEvent('create_room', ({ playerName, clientId, isPublic = true, lobbyName }, ack) => {
    removePlayerFromRooms(socket.id);

    let roomCode = generateRoomCode();
    while (rooms.has(roomCode)) {
      roomCode = generateRoomCode();
    }

    const safeName = sanitizePlayerName(playerName, 'Host');
    const cleanLobbyName = String(lobbyName || '').trim().slice(0, 28) || `Lobby by ${safeName}`;
    const newRoom = {
      hostId: socket.id,
      phase: 'lobby',
      isPublic: isPublic !== false,
      lobbyName: cleanLobbyName,
      createdAt: Date.now(),
      lastTurnCounter: -1,
      gameState: null,
      players: [{
        id: socket.id,
        clientId: sanitizeClientId(clientId),
        name: safeName,
        isHost: true,
        isSetupReady: false,
        inLobby: true
      }]
    };

    rooms.set(roomCode, newRoom);
    socket.join(roomCode);

    const lobbyPlayers = getLobbyPlayers(newRoom);
    socket.emit('room_created', { roomCode, isPublic: newRoom.isPublic, lobbyName: newRoom.lobbyName, players: lobbyPlayers });
    if (typeof ack === 'function') {
      ack({ ok: true, roomCode, isPublic: newRoom.isPublic, lobbyName: newRoom.lobbyName, players: lobbyPlayers });
    }
    emitRoomStateToLobby(roomCode, newRoom);
  });

  onEvent('join_room', ({ roomCode, playerName, clientId }) => {
    removePlayerFromRooms(socket.id);

    const code = normalizeRoomCode(roomCode);
    const room = rooms.get(code);
    if (!room) {
      socket.emit('error_message', { message: 'room_not_found' });
      return;
    }

    // Kein Beitritt mitten in ein laufendes Spiel (verhindert Setup-/State-Desync)
    if (room.phase !== 'lobby') {
      socket.emit('error_message', { message: 'game_in_progress' });
      return;
    }

    const safeName = sanitizePlayerName(playerName, 'Spieler');
    const cid = sanitizeClientId(clientId);

    // Nach einem Seiten-Reload den eigenen, noch reservierten Platz übernehmen statt doppelt aufzutauchen
    const ownSeat = cid && room.players.find(p => p.clientId === cid && !isPlayerConnected(p));
    if (getLobbyPlayers(room).filter(p => !ownSeat || p.id !== ownSeat.id).length >= MAX_PLAYERS) {
      socket.emit('error_message', { message: 'room_full' });
      return;
    }

    if (ownSeat) {
      reseatPlayer(code, room, ownSeat, socket, cid);
      ownSeat.name = safeName;
      ownSeat.inLobby = true;
      ownSeat.isSetupReady = false;
      socket.emit('room_joined', { roomCode: code, lobbyName: room.lobbyName, isPublic: room.isPublic, players: getLobbyPlayers(room) });
      emitRoomStateToLobby(code, room);
      return;
    }

    room.players.push({
      id: socket.id,
      clientId: cid,
      name: safeName,
      isHost: false,
      isSetupReady: false,
      inLobby: true
    });
    socket.join(code);

    socket.emit('room_joined', { roomCode: code, lobbyName: room.lobbyName, isPublic: room.isPublic, players: getLobbyPlayers(room) });
    emitRoomStateToLobby(code, room);
  });

  onEvent('return_to_lobby', ({ roomCode, playerName, clientId }) => {
    const code = normalizeRoomCode(roomCode);
    const room = rooms.get(code);
    if (!room) {
      socket.emit('error_message', { message: 'room_not_found' });
      return;
    }

    const cid = sanitizeClientId(clientId);
    let player = room.players.find(p => p.id === socket.id || (cid && p.clientId === cid));

    // Laufende Spiele niemals zurücksetzen
    if (room.phase === 'setup' || room.phase === 'playing') {
      if (!player) {
        socket.emit('error_message', { message: 'game_in_progress' });
        return;
      }
      // Spielstart während des Verbindungsabbruchs verpasst -> Platz zurückgeben und Start nachreichen
      const oldId = reseatPlayer(code, room, player, socket, cid);
      if (oldId !== socket.id) {
        socket.to(code).emit('player_reconnected', { oldPlayerId: oldId, newPlayerId: socket.id });
      }
      let startPlayers = room.players.map(p => ({ id: p.id, name: p.name, isHost: !!p.isHost, isSetupReady: !!p.isSetupReady }));
      if (room.gameState) {
        // Der erste Spieler der Liste teilt aus: ist schon ausgeteilt, darf das nicht noch einmal passieren
        startPlayers = [...startPlayers.filter(p => p.id !== socket.id), ...startPlayers.filter(p => p.id === socket.id)];
      }
      socket.emit('game_started', { roomCode: code, players: startPlayers });
      broadcastRoomList();
      return;
    }

    const seatedCount = room.players.filter(p => p !== player && p.inLobby !== false).length;
    if (seatedCount >= MAX_PLAYERS) {
      socket.emit('error_message', { message: 'room_full' });
      return;
    }

    if (!player) {
      player = {
        id: socket.id,
        clientId: cid,
        name: sanitizePlayerName(playerName, 'Spieler'),
        isHost: false,
        isSetupReady: false,
        inLobby: true
      };
      room.players.push(player);
      socket.join(code);
    } else {
      reseatPlayer(code, room, player, socket, cid);
      if (playerName) player.name = sanitizePlayerName(playerName, player.name);
      player.inLobby = true;
      player.isSetupReady = false;
      delete player.faceUp;
      delete player.hand;
    }

    reassignHostIfNeeded(room);

    if (room.phase !== 'lobby') {
      room.phase = 'lobby';
      room.lastTurnCounter = -1;
      room.gameState = null;
    }

    socket.emit('returned_to_lobby', {
      roomCode: code,
      isHost: !!player.isHost,
      isPublic: room.isPublic,
      lobbyName: room.lobbyName,
      players: getLobbyPlayers(room)
    });
    emitRoomStateToLobby(code, room);
  });

  // Rejoin nach Seiten-Reload (F5 / Browser-Refresh) während eines laufenden Spiels
  onEvent('rejoin_active_game', ({ roomCode, clientId, playerName }) => {
    const code = normalizeRoomCode(roomCode);
    const room = rooms.get(code);
    if (!room) {
      socket.emit('rejoin_failed');
      return;
    }

    const cid = sanitizeClientId(clientId);
    let player = room.players.find(p => (cid && p.clientId === cid) || p.id === socket.id);
    if (!player && playerName) {
      player = room.players.find(p => p.name === playerName && p.disconnectTimer);
    }
    if (!player) {
      socket.emit('rejoin_failed');
      return;
    }

    const oldSocketId = reseatPlayer(code, room, player, socket, cid);
    socket.emit('rejoin_success', {
      roomCode: code,
      roomPhase: room.phase,
      gameState: room.gameState || null,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        isHost: !!p.isHost,
        isSetupReady: !!p.isSetupReady,
        inLobby: p.inLobby !== false
      })),
      oldSocketId,
      newSocketId: socket.id
    });

    if (oldSocketId !== socket.id) {
      socket.to(code).emit('player_reconnected', {
        oldPlayerId: oldSocketId,
        newPlayerId: socket.id
      });
      broadcastRoomList();
    }
  });

  // Timeout-Kick bei Inaktivität (kein manueller Kick)
  onEvent('kick_timeout', ({ roomCode, playerId: rawPlayerId }) => {
    const code = normalizeRoomCode(roomCode);
    const room = rooms.get(code);
    if (!room || room.phase !== 'playing') return;
    const playerId = resolvePlayerId(room, rawPlayerId);

    // Nur Mitglieder dieses Raums dürfen einen Timeout melden
    const sender = room.players.find(p => p.id === socket.id);
    if (!sender) return;

    const removed = room.players.find(p => p.id === playerId);
    if (!removed) return;

    // Nur der betroffene Spieler selbst oder der Host darf den Timeout auslösen
    if (socket.id !== playerId && room.hostId !== socket.id) return;

    clearPlayerTimer(removed);

    io.to(playerId).emit('kicked_inactivity');
    const targetSocket = io.sockets.sockets.get(playerId);
    if (targetSocket) targetSocket.leave(code);

    room.players = room.players.filter(p => p.id !== playerId);
    removePlayerFromGameState(room, playerId);
    reassignHostIfNeeded(room);

    if (room.players.length === 0) {
      rooms.delete(code);
      broadcastRoomList();
    } else {
      emitRoomStateToLobby(code, room);
      io.to(code).emit('player_left_game', {
        playerId,
        name: removed.name || 'Ein Spieler',
        reason: 'timeout'
      });
    }
  });

  onEvent('start_game', ({ roomCode }) => {
    const code = normalizeRoomCode(roomCode);
    const room = rooms.get(code);
    if (!room || room.hostId !== socket.id || room.phase !== 'lobby') return;

    if (room.players.filter(p => p.inLobby !== false && isPlayerConnected(p)).length < 2) {
      socket.emit('error_message', { message: 'not_enough_players' });
      emitRoomStateToLobby(code, room);
      return;
    }

    // Spieler entfernen, die nach Spielende nicht in die Lobby zurückgekehrt sind
    const inactivePlayers = room.players.filter(p => p.inLobby === false);
    inactivePlayers.forEach(p => {
      clearPlayerTimer(p);
      const s = io.sockets.sockets.get(p.id);
      if (s) s.leave(code);
    });
    // Host an erste Stelle: der erste Spieler teilt im Client die Karten aus
    room.players = room.players
      .filter(p => p.inLobby !== false)
      .sort((a, b) => Number(!!b.isHost) - Number(!!a.isHost));

    room.phase = 'setup';
    room.lastTurnCounter = -1;
    room.gameState = null;
    room.players.forEach(p => {
      p.isSetupReady = false;
      p.inLobby = false;
      delete p.faceUp;
      delete p.hand;
    });

    const cleanPlayers = room.players.map(p => ({
      id: p.id,
      name: p.name,
      isHost: !!p.isHost,
      isSetupReady: false
    }));

    io.to(code).emit('game_started', {
      roomCode: code,
      players: cleanPlayers
    });
    broadcastRoomList();
  });

  onEvent('setup_ready', ({ roomCode, faceUpCards, handCards }) => {
    const code = normalizeRoomCode(roomCode);
    const room = rooms.get(code);
    if (!room || room.phase !== 'setup') return;

    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    player.isSetupReady = true;
    player.faceUp = Array.isArray(faceUpCards) ? faceUpCards : [];
    player.hand = Array.isArray(handCards) ? handCards : [];

    // Status an andere weitergeben, damit die Setup-Warteanzeige weiß, wie viele bereit sind
    const readyCount = room.players.filter(p => p.isSetupReady).length;
    io.to(code).emit('setup_progress', { readyCount, totalCount: room.players.length });

    finalizeSetupIfAllReady(code, room);
  });

  onEvent('leave_lobby', () => {
    removePlayerFromRooms(socket.id, 'left');
  });

  onEvent('update_gamestate', ({ newState }) => {
    if (!newState || !newState.roomCode || !Array.isArray(newState.players)) return;
    const targetCode = normalizeRoomCode(newState.roomCode);
    const room = rooms.get(targetCode);
    if (!room) return;

    // Nur Mitglieder dieses Raums dürfen den Spielzustand aktualisieren
    if (!room.players.some(p => p.id === socket.id)) return;

    // Nur Updates annehmen, die zur Raum-Phase passen: Nachzügler dürfen Lobby oder Endstand nicht kippen
    if (newState.phase === 'setup') {
      if (room.phase !== 'setup' || room.gameState) return;
      room.lastTurnCounter = -1;
    } else if (newState.phase === 'finished') {
      if (room.phase !== 'playing') return;
      room.phase = 'finished';
    } else if (newState.phase === 'playing') {
      if (room.phase !== 'playing' || typeof newState.turnCounter !== 'number') return;
      if (newState.turnCounter <= room.lastTurnCounter) return; // Doppeltes oder veraltetes State-Update blockieren
      room.lastTurnCounter = newState.turnCounter;
    } else {
      return;
    }

    room.gameState = {
      ...newState,
      roomCode: targetCode,
      players: newState.players.filter(p => p && typeof p === 'object').map(p => {
        const realId = p.id === 'player' ? socket.id : resolvePlayerId(room, p.realId || p.id);
        return { ...p, id: realId, realId };
      })
    };

    // Wer den Raum schon verlassen hat, kann in einem kurz vorher gesendeten Stand noch enthalten sein
    const leftPlayers = room.gameState.players.filter(p => !p.isBot && !room.players.some(rp => rp.id === p.realId));
    leftPlayers.forEach(p => {
      removePlayerFromGameState(room, p.realId);
      if (room.phase === 'setup') {
        socket.emit('player_left_game', { playerId: p.realId, name: p.name, reason: 'left' });
      }
    });

    socket.to(targetCode).emit('gamestate_updated', room.gameState);
  });

  onEvent('game_action', (data) => {
    if (!data.roomCode) return;
    const targetCode = normalizeRoomCode(data.roomCode);
    const room = rooms.get(targetCode);
    if (!room) return;
    if (!room.players.some(p => p.id === socket.id)) return;
    socket.to(targetCode).emit('action_received', data);
  });

  socket.on('disconnect', () => {
    let wasSeated = false;
    for (const [code, room] of rooms.entries()) {
      const player = room.players.find(p => p.id === socket.id);
      if (!player) continue;
      wasSeated = true;
      clearPlayerTimer(player);
      const disconnectingId = socket.id;
      player.disconnectTimer = setTimeout(() => {
        removePlayerFromRooms(disconnectingId, 'disconnect');
      }, DISCONNECT_GRACE_MS);
      if (room.phase === 'lobby') io.to(code).emit('update_players', getLobbyPlayers(room));
    }
    if (wasSeated) broadcastRoomList();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Shithead Server läuft auf Port ${PORT}`);
});