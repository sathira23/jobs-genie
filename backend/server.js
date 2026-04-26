require("dotenv").config();

// Core dependencies
const express = require("express");
const http = require("http");
const path = require("path");
const mongoose = require("mongoose");

// Middleware dependencies
const bodyParser = require("body-parser");
const cors = require("cors");
const socketIo = require("socket.io");

// Route imports
const userRoute = require("./routers/user.router");
const messageRoute = require("./routers/message.router");
const jobRoute = require("./routers/job.router");
const companyRoute = require("./routers/company.router");
const institutionRoute = require("./routers/institution.routes");
const courseRoute = require("./routers/course.routes");
const consultantRoute = require("./routers/consultant.router");
const consultantbookingRoute = require("./routers/consultantbooking.router");
const postRoute = require("./routers/post.router");

// Model imports
const Message = require("./models/message.model");

// Express and Socket.io configuration
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
    credentials: true,
  },
});

const PORT = process.env.PORT || 5000;
const URI = process.env.MONGO_URI;
// MongoDB Connection
mongoose
  .connect(URI, { dbName: "mydatabase" })
  .then(() => console.log("✅ Database is connected"))
  .catch((err) => console.error("❌ Database connection error:", err));

// Middleware Setup
app.use(cors());
app.use(bodyParser.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes Setup
app.use("/api/users", userRoute);
app.use("/api/messages", messageRoute);
app.use("/api/jobs", jobRoute);
app.use("/api/company", companyRoute);
app.use("/api/institution", institutionRoute);
app.use("/api/courses", courseRoute);
app.use("/api/consultants", consultantRoute);
app.use("/api/consultantbooking", consultantbookingRoute);
app.use("/api/posts", postRoute);

// Socket.io Connection Handler
io.on("connection", (socket) => {
  console.log("A user connected");

  // Handle incoming message events
  socket.on("sendMessage", async (data) => {
    const { sender, receiver, content } = data;
    try {
      // Create and save new message to database
      const newMessage = new Message({
        sender,
        receiver,
        content,
      });
      await newMessage.save();
      console.log("Message saved to the database:", newMessage);

      // Broadcast message to all connected clients
      io.emit("receiveMessage", newMessage);
    } catch (err) {
      console.error("Error saving message:", err);
    }
  });

  // Handle user disconnection
  socket.on("disconnect", () => {
    console.log("A user disconnected");
  });
});

// Start Server
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
