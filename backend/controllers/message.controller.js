const Message = require("../models/message.model");

/**
 * Send a message between two users
 */
exports.sendMessage = async (req, res) => {
  const { receiverId, content } = req.body;
  const senderId = req.user.id;

  const message = new Message({
    sender: senderId,
    receiver: receiverId,
    content,
  });

  await message.save();
  res.status(201).json({ message: "Message sent", message });
};

/**
 * Get all messages between two users
 */
exports.getMessages = async (req, res) => {
  const { userId } = req.params;

  const messages = await Message.find({
    $or: [
      { sender: req.user.id, receiver: userId },
      { sender: userId, receiver: req.user.id },
    ],
  }).sort({ createdAt: 1 });

  res.json(messages);
};

/**
 * Delete entire conversation between two users
 */
exports.deleteConversation = async (req, res) => {
  try {
    const { userId } = req.params;

    await Message.deleteMany({
      $or: [
        { sender: req.user.id, receiver: userId },
        { sender: userId, receiver: req.user.id },
      ],
    });

    res.status(200).json({ message: "Chat deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting chat", error: error.message });
  }
};
