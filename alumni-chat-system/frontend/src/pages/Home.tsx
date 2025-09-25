

// frontend/src/pages/Home.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSocketContext } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";
import ChannelList from "../components/chat/ChannelList";
import UserList from "../components/chat/UserList";

type ChatMsg = {
  id: string;
  text: string;
  by?: string | null;
  at: string;        // ISO string
  channel: string;
};

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

const Home: React.FC = () => {
  const socket = useSocketContext();
  const { user, login, logout } = useAuth();
  const [channels, setChannels] = useState<string[]>([]);
  const [currentChannel, setCurrentChannel] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [channelUsers, setChannelUsers] = useState<string[]>([]);
  const endRef = useRef<HTMLDivElement | null>(null);

  // auto-scroll when messages change
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // get channels on connect
  useEffect(() => {
    if (!socket) return;
    socket.emit("getChannels");
    const onList = (list: string[]) => setChannels(list);
    socket.on("channelList", onList);
    return () => socket.off("channelList", onList);
  }, [socket]);

  const joinChannel = (channel: string) => {
    if (!socket) return;
    setCurrentChannel(channel);
    setMessages([]);
    socket.emit("joinChannel", { channel, user: user ?? "Guest" });
  };

  // history + new messages
  useEffect(() => {
    if (!socket) return;

    const onHistory = (history: ChatMsg[]) => setMessages(history || []);
    const onNew = (msg: ChatMsg) => setMessages((prev) => [...prev, msg]);

    socket.on("channelMessages", onHistory);
    socket.on("chat message", onNew);

    return () => {
      socket.off("channelMessages", onHistory);
      socket.off("chat message", onNew);
    };
  }, [socket, currentChannel]);

  // presence
  useEffect(() => {
    if (!socket) return;
    const onUsers = (users: string[]) => setChannelUsers(users || []);
    socket.on("channelUsers", onUsers);
    return () => socket.off("channelUsers", onUsers);
  }, [socket, currentChannel]);

  const sendMessage = () => {
    if (!socket || !currentChannel || !input.trim()) return;
    const msg: ChatMsg = {
      id: Date.now().toString(),
      text: input.trim(),
      by: user ?? "Guest",
      at: new Date().toISOString(),
      channel: currentChannel,
    };
    socket.emit("chat message", msg);
    setInput("");
  };

  const you = useMemo(() => user ?? "Guest", [user]);

  return (
    <div style={{ display: "flex", gap: 12, padding: 16, height: "100vh", background: "#0b1220", color: "white" }}>
      <ChannelList
        channels={channels}
        current={currentChannel}
        onSelect={joinChannel}
        onCreate={(name) => joinChannel(name)}
      />

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ fontSize: 28 }}>Welcome {user || "Guest"}</h1>
          {!user ? (
            <div>
              <input id="uname" placeholder="username" style={{ padding: 6 }} />
              <button
                onClick={() => {
                  const el = document.getElementById("uname") as HTMLInputElement | null;
                  const name = el?.value?.trim();
                  if (name) {
                    login(name);
                    if (currentChannel && socket) {
                      socket.emit("joinChannel", { channel: currentChannel, user: name });
                    }
                  }
                }}
                style={{ marginLeft: 8, padding: "6px 8px" }}
              >
                Login
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                if (currentChannel && socket) socket.emit("leaveChannel", currentChannel);
                logout();
              }}
              style={{ padding: "6px 8px" }}
            >
              Logout
            </button>
          )}
        </div>

        <h2 style={{ marginTop: 12 }}>{currentChannel ? `#${currentChannel}` : "Select a channel"}</h2>

        <div style={{ display: "flex", flex: 1, gap: 12, marginTop: 8, minHeight: 0 }}>
          {/* Messages area */}
          <div
            style={{
              flex: 1,
              border: "1px solid #374151",
              borderRadius: 6,
              padding: 12,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {messages.length === 0 ? (
              <p style={{ color: "#9CA3AF" }}>No messages</p>
            ) : (
              messages.map((m) => {
                const mine = m.by === you;
                return (
                  <div
                    key={m.id}
                    style={{
                      display: "flex",
                      justifyContent: mine ? "flex-end" : "flex-start",
                      marginBottom: 10,
                    }}
                  >
                    <div
                      style={{
                        maxWidth: "70%",
                        background: mine ? "#1f2937" : "#111827",
                        border: mine ? "1px solid #374151" : "1px solid #22283a",
                        padding: "8px 10px",
                        borderRadius: 10,
                      }}
                    >
                      <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 4 }}>
                        <strong style={{ color: "#fff" }}>{m.by}</strong> • {formatTime(m.at)}
                      </div>
                      <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{m.text}</div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={endRef} />
          </div>

          {/* Online users */}
          <UserList users={channelUsers} title="Online" />
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={currentChannel ? "Type a message..." : "Join a channel first"}
            style={{ flex: 1, padding: 8 }}
            disabled={!currentChannel}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage} disabled={!currentChannel} style={{ padding: "6px 12px" }}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
