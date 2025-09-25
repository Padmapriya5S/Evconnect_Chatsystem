// ChatWindow.tsx
import React from "react";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

interface Message {
  id?: string;
  senderId: string;
  content: string;
  timestamp: string;
}

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (msg: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage }) => {
  // Deduplicate messages by id if available, else by (content + senderId + timestamp)
  const uniqueMessages = Array.from(
    new Map(
      messages.map((msg) => [
        msg.id || `${msg.content}-${msg.senderId}-${msg.timestamp}`,
        msg,
      ])
    ).values()
  );

  return (
    <div className="flex flex-col h-full">
      <MessageList messages={uniqueMessages} />
      <MessageInput onSendMessage={onSendMessage} />
    </div>
  );
};

export default ChatWindow;

