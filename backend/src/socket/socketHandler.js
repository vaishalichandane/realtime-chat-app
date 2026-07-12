const Message = require("../models/Message");

// Tracks username -> Set of socket ids, since one user could theoretically
// have multiple tabs open. A user only goes "offline" once every one of
// their sockets disconnects.
const onlineUsers = new Map();

function broadcastOnlineUsers(io) {
  io.emit("presence:update", Array.from(onlineUsers.keys()));
}

function registerSocketHandlers(io) {
  io.on("connection", (socket) => {
    console.log("[socket] connected:", socket.id);

    // Client sends this right after connecting, once the user is "logged in"
    socket.on("user:join", (username) => {
      if (!username || !username.trim()) return;

      const cleanName = username.trim();
      socket.data.username = cleanName;

      if (!onlineUsers.has(cleanName)) {
        onlineUsers.set(cleanName, new Set());
      }
      onlineUsers.get(cleanName).add(socket.id);

      broadcastOnlineUsers(io);
    });

    // Real-time message broadcast. Persistence also happens here so a
    // client that only speaks socket (no REST call) still gets saved history.
    socket.on("message:send", async (payload, ack) => {
      try {
        const sender = (payload?.sender || "").trim();
        const text = (payload?.text || "").trim();

        if (!sender || !text) {
          if (typeof ack === "function") {
            ack({ ok: false, error: "sender and text are required" });
          }
          return;
        }

        const message = await Message.create({ sender, text, status: "delivered" });

        // Broadcast to everyone, including sender, so all clients render
        // from a single source of truth instead of doing local optimistic
        // inserts that can drift from the DB copy.
        io.emit("message:new", message);

        if (typeof ack === "function") {
          ack({ ok: true, message });
        }
      } catch (err) {
        console.error("[socket] message:send error:", err.message);
        if (typeof ack === "function") {
          ack({ ok: false, error: "Failed to send message" });
        }
      }
    });

    // Typing indicator: broadcast to everyone except the typer.
    socket.on("typing:start", (username) => {
      socket.broadcast.emit("typing:update", { username, isTyping: true });
    });

    socket.on("typing:stop", (username) => {
      socket.broadcast.emit("typing:update", { username, isTyping: false });
    });

    socket.on("disconnect", () => {
      const username = socket.data.username;
      console.log("[socket] disconnected:", socket.id, username || "(no user)");

      if (username && onlineUsers.has(username)) {
        const sockets = onlineUsers.get(username);
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(username);
        }
        broadcastOnlineUsers(io);
      }
    });

    socket.on("error", (err) => {
      console.error("[socket] socket error:", err.message);
    });
  });
}

module.exports = registerSocketHandlers;
