const express = require("express");
const messageController = require("../controllers/message.controller");
const authenticateUser = require("../middleware/authMiddleware");
const router = express.Router();

// Send a message
router.post("/send", authenticateUser, messageController.sendMessage);

// Get messages between two users
router.get("/:userId", authenticateUser, messageController.getMessages);

// Delete messages between two users
router.delete("/:userId", authenticateUser, messageController.deleteConversation);

module.exports = router;
