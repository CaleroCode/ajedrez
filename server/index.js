import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import { Chess } from "chess.js";

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = 4000;
const rooms = new Map();

function generateRoomId() {
  return Math.random().toString(36).slice(2, 7).toUpperCase();
}

function getRoom(roomId) {
  return rooms.get(roomId);
}

function createRoom() {
  const roomId = generateRoomId();
  rooms.set(roomId, {
    chess: new Chess(),
    players: [],
    chat: []
  });
  return roomId;
}

io.on("connection", (socket) => {
  console.log("socket conectado:", socket.id);

  socket.on("createRoom", (cb) => {
    const roomId = createRoom();
    cb?.({ ok: true, roomId });
  });

  socket.on("joinRoom", ({ roomId, nick }, cb) => {
    const room = getRoom(roomId);
    if (!room) return cb?.({ ok: false, error: "Sala no existe." });
    if (room.players.length >= 2) return cb?.({ ok: false, error: "La sala está completa." });
    const color = room.players.length === 0 ? "w" : "b";
    room.players.push({ socketId: socket.id, nick, color });
    socket.join(roomId);
    const payload = {
      ok: true,
      roomId,
      color,
      fen: room.chess.fen(),
      players: room.players.map((p) => ({ nick: p.nick, color: p.color }))
    };
    cb?.(payload);
    io.to(roomId).emit("roomUpdate", {
      players: room.players.map((p) => ({ nick: p.nick, color: p.color })),
      fen: room.chess.fen(),
      turn: room.chess.turn(),
      gameOver: room.chess.isGameOver()
    });
  });

  socket.on("move", ({ roomId, from, to, promotion }, cb) => {
    const room = getRoom(roomId);
    if (!room) return cb?.({ ok: false, error: "Sala no existe." });
    const player = room.players.find((p) => p.socketId === socket.id);
    if (!player) return cb?.({ ok: false, error: "No estás en esta sala." });
    const isPlayerTurn = room.chess.turn() === player.color;
    if (!isPlayerTurn) return cb?.({ ok: false, error: "No es tu turno." });
    try {
      const move = room.chess.move({ from, to, promotion: promotion || "q" });
      if (!move) return cb?.({ ok: false, error: "Movimiento inválido." });
      const update = {
        ok: true,
        fen: room.chess.fen(),
        move,
        turn: room.chess.turn(),
        gameOver: room.chess.isGameOver(),
        checkmate: room.chess.isCheckmate(),
        draw: room.chess.isDraw()
      };
      io.to(roomId).emit("boardUpdate", update);
      cb?.(update);
    } catch (e) {
      cb?.({ ok: false, error: "Movimiento inválido." });
    }
  });

  socket.on("chatMessage", ({ roomId, nick, text }) => {
    const room = getRoom(roomId);
    if (!room) return;
    const msg = { nick, text: String(text).slice(0, 500), ts: Date.now() };
    room.chat.push(msg);
    if (room.chat.length > 200) room.chat.shift();
    io.to(roomId).emit("chatUpdate", msg);
  });

  socket.on("resetGame", ({ roomId }) => {
    const room = getRoom(roomId);
    if (!room) return;
    room.chess = new Chess();
    io.to(roomId).emit("boardUpdate", {
      fen: room.chess.fen(),
      move: null,
      turn: room.chess.turn(),
      gameOver: false,
      checkmate: false,
      draw: false
    });
  });

  socket.on("disconnect", () => {
    for (const [roomId, room] of rooms.entries()) {
      const idx = room.players.findIndex((p) => p.socketId === socket.id);
      if (idx !== -1) {
        room.players.splice(idx, 1);
        io.to(roomId).emit("roomUpdate", {
          players: room.players.map((p) => ({ nick: p.nick, color: p.color })),
          fen: room.chess.fen(),
          turn: room.chess.turn(),
          gameOver: room.chess.isGameOver()
        });
        if (room.players.length === 0) rooms.delete(roomId);
        break;
      }
    }
  });
});

app.get("/", (_, res) => res.send("Chess Socket.io server OK"));

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
