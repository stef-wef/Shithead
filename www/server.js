const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);

// HIER GEFIXT: Strikte CORS-Erlaubnis für WebSockets hinzugefügt
const io = new Server(server, { 
    cors: { 
        origin: "*",
        methods: ["GET", "POST"]
    } 
});
const rooms = {};

app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

io.on("connection", (socket) => {

  socket.on("create_room", (data) => {
    console.log(`Spieler verbunden: ${socket.id} Name: ${data.playerName}`);

    if (data.playerName === "Stef" || data.playerName === "Elias") {
        console.log(`⭐ [VIP] ${data.playerName} hat eine neue Lobby erstellt!`);
    }

    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    socket.join(roomCode);
    rooms[roomCode] = { 
        players: [ { id: socket.id, name: data.playerName, isHost: true, setupReady: false, faceUp: [], hand: [] } ] 
    };
    socket.emit("room_created", { roomCode });
    io.to(roomCode).emit("update_players", rooms[roomCode].players);
  });

  socket.on("join_room", (data) => {
    console.log(`Spieler verbunden: ${socket.id} Name: ${data.playerName}`);

    const roomCode = data.roomCode;
    
    if (!rooms[roomCode]) {
        return socket.emit("error_message", { message: "room_not_found" });
    }
    
    socket.join(roomCode);
    const newPlayer = { id: socket.id, name: data.playerName, isHost: false, setupReady: false, faceUp: [], hand: [] };
    rooms[roomCode].players.push(newPlayer);
    
    socket.emit("room_joined", { roomCode: roomCode });
    io.to(roomCode).emit("update_players", rooms[roomCode].players);
  });

  socket.on("kick_player", (data) => {
    if (rooms[data.roomCode]) {
        const pIndex = rooms[data.roomCode].players.findIndex(p => p.id === data.playerId);
        if (pIndex !== -1) {
            io.to(data.playerId).emit("kicked");
            
            const kickedSocket = io.sockets.sockets.get(data.playerId);
            if (kickedSocket) kickedSocket.leave(data.roomCode);

            rooms[data.roomCode].players.splice(pIndex, 1);
            io.to(data.roomCode).emit("update_players", rooms[data.roomCode].players);
        }
    }
  });

  socket.on("leave_lobby", () => {
      handlePlayerLeave(socket);
  });

  socket.on("start_game", (data) => {
      if (rooms[data.roomCode]) {
          io.to(data.roomCode).emit("game_started", { 
              players: rooms[data.roomCode].players 
          });
      }
  });

  socket.on("setup_ready", (data) => {
      let roomCode = null;
      for (const code in rooms) {
          if (rooms[code].players.find(p => p.id === socket.id)) {
              roomCode = code;
              break;
          }
      }

      if (roomCode) {
          const room = rooms[roomCode];
          const p = room.players.find(pl => pl.id === socket.id);
          
          if (p) {
              p.setupReady = true;
              p.faceUp = data.faceUpCards;
              p.hand = data.handCards;
          }

          const allReady = room.players.every(player => player.setupReady === true);
          
          if (allReady) {
              io.to(roomCode).emit("all_setup_ready", {
                  players: room.players,
                  startIndex: 0
              });
          }
      }
  });

  socket.on("update_gamestate", (data) => {
      socket.broadcast.to(data.newState.roomCode || findRoomByPlayer(socket.id)).emit("gamestate_updated", data.newState);
  });

  socket.on("game_action", (data) => {
      socket.broadcast.to(data.roomCode || findRoomByPlayer(socket.id)).emit("action_received", data);
  });

  socket.on("disconnect", () => {
    handlePlayerLeave(socket);
  });
});

function handlePlayerLeave(socket) {
    Object.keys(rooms).forEach(roomCode => {
        const room = rooms[roomCode];
        const pIndex = room.players.findIndex(p => p.id === socket.id);
        
        if (pIndex !== -1) {
            const isHost = room.players[pIndex].isHost;
            
            if (isHost) {
                io.to(roomCode).emit("lobby_closed");
                delete rooms[roomCode];
            } else {
                room.players.splice(pIndex, 1);
                io.to(roomCode).emit("update_players", room.players);
                if (room.players.length === 0) delete rooms[roomCode];
            }
        }
    });
}

function findRoomByPlayer(socketId) {
    for (const code in rooms) {
        if (rooms[code].players.find(p => p.id === socketId)) return code;
    }
    return null;
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => console.log(`Server läuft auf Port ${PORT} und lauscht im gesamten Netzwerk.`));