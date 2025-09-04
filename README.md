# ♟️ React Chess Chat

Aplicación de ajedrez online con chat en tiempo real, hecha con **React**, **Socket.IO**, **Express** y **chess.js**.  
Permite crear salas privadas, jugar con un tablero interactivo y chatear con tu oponente durante la partida.

---

## 📦 Tecnologías utilizadas
- [React](https://react.dev/) + [Vite](https://vitejs.dev/) para el frontend
- [react-chessboard](https://www.npmjs.com/package/react-chessboard) para el tablero interactivo
- [chess.js](https://www.npmjs.com/package/chess.js) para validar movimientos y reglas
- [Socket.IO](https://socket.io/) para la comunicación en tiempo real
- [Express](https://expressjs.com/) para el servidor HTTP

---



## Servidor (backend)
cd server
npm install
npm run dev


## Cliente (frontend)
cd client
npm install
npm run dev


## 🎮 Uso

1. Introduce tu **nick** en el lobby.  
2. Pulsa **Crear sala** o **Entrar a sala** con un ID válido.  
3. Copia el **ID de sala** y compártelo con tu oponente.  
4. Empieza a jugar:
   - Turnos y movimientos validados por `chess.js`.  
   - Chat lateral en tiempo real.  
   - Botón para **reiniciar partida**.  

---

## ✨ Funcionalidades implementadas

- [x] Crear y unirse a salas privadas  
- [x] Asignación automática de blancas/negras  
- [x] Validación de jugadas con `chess.js`  
- [x] Actualización de tablero en tiempo real con Socket.IO  
- [x] Chat lateral por sala  
- [x] Reinicio de partida  

---

## 🔮 Próximos pasos / ideas

- [ ] Historial de movimientos  
- [ ] Mostrar si un jugador está en jaque  
- [ ] Temporizador por turnos (reloj de ajedrez)  
- [ ] Despliegue en **Netlify (cliente)** + **Render (servidor)**  
- [ ] Mejorar diseño del tablero y chat  