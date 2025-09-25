import React, { useState } from "react";
import { useChat } from "../../hooks/useChat";

const MessageInput = () => {
  const [message, setMessage] = useState("");
  const { sendMessage } = useChat();

  const handleSendMessage = () => {
    if (message.trim()) {
      sendMessage(message.trim());
      setMessage(""); // Clear the input after sending
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  return (
    <div className="p-4 flex">
      <input
        type="text"
        placeholder="Type a message..."
        className="flex-1 p-2 border rounded"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <button onClick={handleSendMessage} className="ml-2 px-4 py-2 rounded">
        Send
      </button>
    </div>
  );
};

export default MessageInput;