import React from "react";
import { useChat, Message } from "../../hooks/useChat";

const MessageList: React.FC = () => {
  const { messages } = useChat();

  return (
    <div className="chat-container">
      {messages.map((msg: Message) => (
        <div
          key={msg.id}
          className={`message ${msg.sender === "You" ? "self" : "other"}`}
        >
          <strong>{msg.sender}: </strong>
          {msg.text}
        </div>
      ))}
    </div>
  );
};

export default MessageList;
