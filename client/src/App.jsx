import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import Lobby from "./components/Lobby";
import ChatSidebar from "./components/ChatSidebar";

const SERVER_URL = "http://127.0.0.1:4000";

export default function App() {
  const socket = useMemo(
    () => io(SERVER_URL, { autoConnect: true, transports: ["websocket"] }),
    []
  );

  const [nick, setNick] = useState("");
  const [roomId, setRoomId] = useState("");
  const [color, setColor] = useState(null);
  const [players, setPlayers] = useState([]);
  const [fen, setFen] = useState(() => new Chess().fen());
  const [status, setStatus] = useState("Esperando");

  useEffect(() => {
    const onConnect = () => console.log("Conectado a", SERVER_URL);
    const onDisconnect = (reason) => console.warn("Desconectado:", reason);
    const onError = (err) => console.error("connect_error:", err?.message || err);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onError);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onError);
    };
  }, [socket]);

  useEffect(() => {
    function onRoomUpdate(payload) {
      setPlayers(payload.players || []);
      setFen(payload.fen);
      setStatus(payload.gameOver ? "Partida terminada" : payload.turn === "w" ? "Turno de Blancas" : "Turno de Negras");
    }
    function onBoardUpdate(payload) {
      setFen(payload.fen);
      setStatus(
        payload.gameOver
          ? payload.checkmate
            ? "Jaque mate"
            : payload.draw
            ? "Tablas"
            : "Partida terminada"
          : payload.turn === "w"
          ? "Turno de Blancas"
          : "Turno de Negras"
      );
    }
    socket.on("roomUpdate", onRoomUpdate);
    socket.on("boardUpdate", onBoardUpdate);
    return () => {
      socket.off("roomUpdate", onRoomUpdate);
      socket.off("boardUpdate", onBoardUpdate);
    };
  }, [socket]);

  async function ensureConnected() {
    if (socket.connected) return;
    await new Promise((res, rej) => {
      const to = setTimeout(() => rej(new Error("Timeout")), 4000);
      socket.once("connect", () => { clearTimeout(to); res(); });
      socket.connect();
    });
  }

  async function handleCreate({ nick }) {
    try {
      setNick(nick);
      await ensureConnected();
      socket.emit("createRoom", (res) => {
        if (!res?.ok) return alert(res?.error || "Error creando sala");
        const newRoomId = res.roomId;
        socket.emit("joinRoom", { roomId: newRoomId, nick }, (joinRes) => {
          if (!joinRes?.ok) return alert(joinRes?.error || "No se pudo entrar");
          setRoomId(joinRes.roomId);
          setColor(joinRes.color);
          setPlayers(joinRes.players);
          setFen(joinRes.fen);
          setStatus("Turno de Blancas");
        });
      });
    } catch {
      alert("No se pudo conectar con el servidor. ¿Está en http://localhost:4000 ?");
    }
  }

  async function handleJoin({ nick, roomId }) {
    try {
      setNick(nick);
      await ensureConnected();
      socket.emit("joinRoom", { roomId, nick }, (joinRes) => {
        if (!joinRes?.ok) return alert(joinRes?.error || "No se pudo entrar a la sala");
        setRoomId(joinRes.roomId);
        setColor(joinRes.color);
        setPlayers(joinRes.players);
        setFen(joinRes.fen);
        setStatus("Turno de Blancas");
      });
    } catch {
      alert("No se pudo conectar con el servidor. ¿Está en http://localhost:4000 ?");
    }
  }

  function onDrop(sourceSquare, targetSquare) {
    const g = new Chess(fen);
    const m = g.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
    if (!m) return false;

    const prev = fen;
    const next = g.fen();
    setFen(next);

    setTimeout(() => {
      socket.emit("move", { roomId, from: sourceSquare, to: targetSquare, promotion: "q" }, (res) => {
        if (!res?.ok) {
          setFen(prev);
          if (res?.error) alert(res.error);
          return;
        }
        setFen(res.fen);
      });
    }, 0);

    return true;
  }

  if (!roomId) {
    return <Lobby onCreate={handleCreate} onJoin={handleJoin} />;
  }

  const myColorLabel = color === "w" ? "Blancas" : "Negras";

  return (
    <div className="app">
      <ChatSidebar socket={socket} roomId={roomId} nick={nick} />
      <main className="boardWrap">
        <div style={{ width: 520, maxWidth: "95vw" }}>
          <div className="header">
            <div>
              <div className="badge">Tu color</div> <strong>{myColorLabel}</strong>
            </div>
            <div>{status}</div>
          </div>
          <Chessboard
            id="chessboard"
            position={fen}
            onPieceDrop={onDrop}
            arePiecesDraggable={true}
            animationDuration={200}
            customBoardStyle={{ borderRadius: "12px", boxShadow: "0 10px 20px rgba(0,0,0,0.08)" }}
            customDarkSquareStyle={{ backgroundColor: "#769656" }}
            customLightSquareStyle={{ backgroundColor: "#eeeed2" }}
          />
          <div className="controls">
            <button onClick={() => navigator.clipboard.writeText(roomId)}>Copiar ID de sala</button>
            <button onClick={() => { if (confirm("¿Reiniciar partida?")) socket.emit("resetGame", { roomId }); }}>
              Reiniciar
            </button>
          </div>
          <div style={{ marginTop: 8, color: "#6b7280" }}>
            Jugadores: {players.map((p) => `${p.nick}(${p.color === "w" ? "B" : "N"})`).join(", ")}
          </div>
        </div>
      </main>
    </div>
  );
}
