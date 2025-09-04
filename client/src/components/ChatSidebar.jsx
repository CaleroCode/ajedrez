import { useEffect, useRef, useState } from "react";

export default function ChatSidebar({ socket, roomId, nick }) {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    function onMsg(msg) {
      setMessages((prev) => [...prev, msg]);
    }
    socket.on("chatUpdate", onMsg);
    return () => socket.off("chatUpdate", onMsg);
  }, [socket]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function send(e) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    socket.emit("chatMessage", { roomId, nick, text: clean });
    setText("");
  }

  return (
    <aside className="sidebar">
      <div className="header">
        <div>
          <div className="badge">Sala</div> <strong className="roomId">{roomId}</strong>
        </div>
      </div>
      <ul className="chatList">
        {messages.map((m, i) => (
          <li className="chatItem" key={i}>
            <strong>{m.nick}</strong>{" "}
            <small>{new Date(m.ts || Date.now()).toLocaleTimeString()}</small>
            <div>{m.text}</div>
          </li>
        ))}
        <div ref={endRef} />
      </ul>
      <form className="chatForm" onSubmit={send}>
        <input
          placeholder="Escribe un mensaje…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
        />
        <button type="submit">Enviar</button>
      </form>
    </aside>
  );
}
