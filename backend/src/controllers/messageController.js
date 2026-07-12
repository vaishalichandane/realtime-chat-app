const Message = require("../models/Message");

// POST /api/messages
// Persists a message. Real-time delivery is handled separately by the
// socket layer (see socket/socketHandler.js) so this stays a plain REST
// write path that also works if a client can't use sockets.
async function sendMessage(req, res) {
  try {
    const { sender, text } = req.body;

    if (!sender || !sender.trim()) {
      return res.status(400).json({ error: "sender is required" });
    }
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "text is required" });
    }

    const message = await Message.create({
      sender: sender.trim(),
      text: text.trim(),
    });

    return res.status(201).json(message);
  } catch (err) {
    console.error("[messageController] sendMessage error:", err.message);
    return res.status(500).json({ error: "Failed to save message" });
  }
}

// GET /api/messages?limit=50&before=<messageId>
// Returns chat history, oldest first, so the client can render it directly.
async function getHistory(req, res) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);

    const query = {};
    if (req.query.before) {
      query._id = { $lt: req.query.before };
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json(messages.reverse());
  } catch (err) {
    console.error("[messageController] getHistory error:", err.message);
    return res.status(500).json({ error: "Failed to fetch history" });
  }
}

module.exports = { sendMessage, getHistory };
