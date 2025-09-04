import { useState } from "react";

export default function Lobby({ onCreate, onJoin }) {
  const [nick, setNick] = useState("");
  const [roomId, setRoomId] = useState("");

  function submitJoin(e) {
    e.preventDefault();
    if (!nick || !roomId) return;
    onJoin({ nick: nick.trim(), roomId: roomId.trim().toUpperCase() });
  }

  return (
    <div className="lobby">
      <div className="card">
        <h2>Entrar a la partida</h2>
        <form onSubmit={submitJoin}>
          <input placeholder="Tu nick" value={nick} onChange={(e) => setNick(e.target.value)} />
          <input placeholder="ID de sala (p.ej. ABC12)" value={roomId} onChange={(e) => setRoomId(e.target.value)} />
          <button type="submit">Unirme a sala</button>
        </form>
        <hr style={{ margin: "16px 0" }} />
        <h3>¿No tienes sala?</h3>
        <button
          onClick={() => {
            if (!nick.trim()) return alert("Escribe tu nick");
            onCreate({ nick: nick.trim() });
          }}
        >
          Crear una sala nueva
        </button>
      </div>
    </div>
  );
}
