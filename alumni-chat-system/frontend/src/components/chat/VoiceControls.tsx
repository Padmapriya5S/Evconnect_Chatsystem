// src/components/chat/VoiceControls.tsx
import React from "react";

const VoiceControls: React.FC = () => {
  return (
    <div className="p-3 border-t border-gray-700">
      <button className="px-4 py-2 bg-green-600 rounded hover:bg-green-500">
        Join Voice
      </button>
    </div>
  );
};

export default VoiceControls;
