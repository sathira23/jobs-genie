const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const http = require("http");
const socketIo = require("socket.io");
require("dotenv").config();
const path = require("path");

// Import Routes
const userRoute = require("./routers/user.router");
const messageRoute = require("./routers/message.router");
const jobRoute = require("./routers/job.router");
const companyRoute = require("./routers/company.router");
const institutionRoute = require("./routers/institution.routes");
const courseRoute = require("./routers/course.routes");
const consultantRoute = require("./routers/consultant.router");
const consultantbookingRoute = require("./routers/consultantbooking.router");
const postRoute = require("./routers/post.router");

// Import the Message model for saving messages to the database
const Message = require("./models/message.model");

// App Config
const app = express();
const server = http.createServer(app); // Using HTTP server to integrate with Socket.io
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5173", // Allow the frontend to connect to the backend
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
    credentials: true,
  },
});

const PORT = process.env.PORT || 5000;

// MongoDB Connection
const URI = process.env.MONGO_URI;
mongoose
  .connect(URI, { dbName: "mydatabase" })
  .then(() => console.log("✅ Database is connected"))
  .catch((err) => console.error("❌ Database connection error:", err));

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Serve static files from the 'uploads' folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/users", userRoute);
app.use("/api/messages", messageRoute);
app.use("/api/jobs", jobRoute);
app.use("/api/company", companyRoute);
app.use("/api/institution", institutionRoute);
app.use("/api/courses", courseRoute);
app.use("/api/consultants", consultantRoute);
app.use("/api/consultantbooking", consultantbookingRoute);
app.use("/api/posts", postRoute);

// Socket.io connection and messaging
io.on("connection", (socket) => {
  console.log("A user connected");

  // Listening for the 'sendMessage' event from the client
  socket.on("sendMessage", async (data) => {
    // Save the message to the database
    const { sender, receiver, content } = data;
    try {
      const newMessage = new Message({
        sender,
        receiver,
        content,
      });
      await newMessage.save(); // Save the message to the database

      console.log("Message saved to the database:", newMessage);

      // Emit the message to all connected clients
      io.emit("receiveMessage", newMessage); // Broadcast the message to all connected clients
    } catch (err) {
      console.error("Error saving message:", err);
    }
  });

  // When a user disconnects
  socket.on("disconnect", () => {
    console.log("A user disconnected");
  });
});

// Server startup
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
