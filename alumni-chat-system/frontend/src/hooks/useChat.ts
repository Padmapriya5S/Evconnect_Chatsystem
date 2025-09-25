import { useEffect, useState } from "react";
import { useSocket } from "./useSocket";

export const useChat = () => {
  const socket = useSocket();
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("Connected to WebSocket");
    });

    socket.on("disconnect", () => {
      console.log("Disconnected from WebSocket");
    });

    socket.on("message", (message: any) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("message");
    };
  }, [socket]);

  const sendMessage = (message: string) => {
    socket.emit("send_message", { content: message });
  };

  return { messages, sendMessage };
};