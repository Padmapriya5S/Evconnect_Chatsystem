import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// ---- In-memory store ----
let users = {}; // socketId -> { username, channel }
let channels = ["general", "random", "alumni"]; // predefined channels
let messages = {
  general: [],
  random: [],
  alumni: [],
};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join channel
  socket.on("joinChannel", ({ username, channel }) => {
    socket.join(channel);
    users[socket.id] = { username, channel };

    // Send history to new user
    socket.emit("chatHistory", messages[channel]);

    // Update user list
    const channelUsers = Object.values(users)
      .filter((u) => u.channel === channel)
      .map((u) => u.username);

    io.to(channel).emit("userList", channelUsers);
  });

  // Switch channel
  socket.on("switchChannel", ({ channel }) => {
    const user = users[socket.id];
    if (!user) return;

    socket.leave(user.channel);
    socket.join(channel);
    users[socket.id].channel = channel;

    // Send new history
    socket.emit("chatHistory", messages[channel]);

    // Update both old & new channels user lists
    const oldUsers = Object.values(users)
      .filter((u) => u.channel === user.channel)
      .map((u) => u.username);
    io.to(user.channel).emit("userList", oldUsers);

    const newUsers = Object.values(users)
      .filter((u) => u.channel === channel)
      .map((u) => u.username);
    io.to(channel).emit("userList", newUsers);
  });

  // Handle message
  socket.on("sendMessage", (msg) => {
    const user = users[socket.id];
    if (!user) return;

    const newMsg = {
      username: user.username,
      text: msg,
      time: new Date().toLocaleTimeString(),
    };

    messages[user.channel].push(newMsg);
    io.to(user.channel).emit("receiveMessage", newMsg);
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    const user = users[socket.id];
    if (user) {
      const channel = user.channel;
      delete users[socket.id];

      const channelUsers = Object.values(users)
        .filter((u) => u.channel === channel)
        .map((u) => u.username);

      io.to(channel).emit("userList", channelUsers);
    }
    console.log("User disconnected:", socket.id);
  });
});

server.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
