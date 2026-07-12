const express = require("express");
const { sendMessage, getHistory } = require("../controllers/messageController");

const router = express.Router();

router.post("/", sendMessage);
router.get("/", getHistory);

module.exports = router;
