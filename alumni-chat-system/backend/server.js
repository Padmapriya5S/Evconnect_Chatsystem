// backend/server.js
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const admin = require("firebase-admin");
const path = require("path");

// Load your friend's Firebase service account
const serviceAccount = require(path.join(__dirname, "evconnect-key.json"));

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore(); // Firestore client

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] },
});

// In-memory demo state
const channels = ["general", "random", "projects"];
const messagesPerChannel = { general: [], random: [], projects: [] };
const channelUsers = {}; // channel -> { socketId: username }

function emitChannelUsers(channel) {
  const users = Object.values(channelUsers[channel] || {});
  io.to(channel).emit("channelUsers", users);
}

io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  socket.on("getChannels", () => {
    socket.emit("channelList", channels);
  });

  socket.on("joinChannel", (payload) => {
    const channel = typeof payload === "string" ? payload : payload?.channel;
    const user = typeof payload === "string" ? (socket.data.username || "Guest") : (payload?.user || "Guest");
    if (!channel) return;

    // Leave previous channel
    const prev = socket.data.currentChannel;
    if (prev && prev !== channel) {
      socket.leave(prev);
      if (channelUsers[prev]) {
        delete channelUsers[prev][socket.id];
        emitChannelUsers(prev);
      }
    }

    // Join new channel
    if (!channels.includes(channel)) {
      channels.push(channel);
      messagesPerChannel[channel] = [];
      io.emit("channelList", channels);
    }

    socket.join(channel);
    socket.data.currentChannel = channel;
    socket.data.username = user;

    channelUsers[channel] = channelUsers[channel] || {};
    channelUsers[channel][socket.id] = user;

    // Send chat history to joiner
    socket.emit("channelMessages", messagesPerChannel[channel] || []);
    emitChannelUsers(channel);

    console.log(`${socket.id} (${user}) joined #${channel}`);
  });

  // Handle chat messages
  socket.on("chat message", async (msg) => {
    if (!msg?.channel) return;
    const c = msg.channel;
    messagesPerChannel[c] = messagesPerChannel[c] || [];
    messagesPerChannel[c].push(msg);

    // 🔥 Save message to Firestore
    try {
      await db.collection("chats").add({
        user: msg.by,
        message: msg.text,
        channel: msg.channel,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log("✅ Message saved to Firestore");
    } catch (err) {
      console.error("❌ Firestore error:", err);
    }

    // Broadcast to channel
    io.to(c).emit("chat message", msg);
  });

  socket.on("leaveChannel", (channel) => {
    if (!channel) return;
    socket.leave(channel);
    if (channelUsers[channel]) {
      delete channelUsers[channel][socket.id];
      emitChannelUsers(channel);
    }
    if (socket.data.currentChannel === channel) socket.data.currentChannel = null;
  });

  socket.on("disconnect", () => {
    const ch = socket.data.currentChannel;
    if (ch && channelUsers[ch]) {
      delete channelUsers[ch][socket.id];
      emitChannelUsers(ch);
    }
    console.log("❌ Disconnected:", socket.id);
  });
});

app.get("/", (_req, res) => res.send("Socket server running"));

server.listen(8000, () => console.log("🚀 Backend running on http://localhost:8000"));
