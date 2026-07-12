require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const messageRoutes = require("./routes/messageRoutes");
const registerSocketHandlers = require("./socket/socketHandler");

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";

async function start() {
  await connectDB();

  const app = express();
  app.use(cors({ origin: CLIENT_ORIGIN }));
  app.use(express.json());

  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/messages", messageRoutes);

  // Fallback error handler so unexpected errors don't crash the process
  // or leak stack traces to the client.
  app.use((err, req, res, next) => {
    console.error("[server] unhandled error:", err.message);
    res.status(500).json({ error: "Internal server error" });
  });

  const httpServer = http.createServer(app);

  const io = new Server(httpServer, {
    cors: { origin: CLIENT_ORIGIN, methods: ["GET", "POST"] },
  });

  registerSocketHandlers(io);

  httpServer.listen(PORT, () => {
    console.log(`[server] listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("[server] failed to start:", err);
  process.exit(1);
});
