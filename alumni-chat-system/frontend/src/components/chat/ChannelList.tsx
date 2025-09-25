import React from "react";

interface Props {
  channels: string[];
  current: string | null;
  onSelect: (c: string) => void;
  onCreate?: (c: string) => void;
}

const ChannelList: React.FC<Props> = ({ channels, current, onSelect, onCreate }) => {
  const [newName, setNewName] = React.useState("");

  return (
    <div style={{ width: 220, padding: 12 }}>
      <h3 className="text-lg font-bold mb-2">Channels</h3>
      <div>
        {channels.map((c) => (
          <div
            key={c}
            onClick={() => onSelect(c)}
            style={{
              padding: "6px 8px",
              cursor: "pointer",
              background: current === c ? "#1f2937" : "transparent",
              borderRadius: 6,
              marginBottom: 6,
            }}
          >
            # {c} 
         
 </div>
        ))}
      </div>

      <div style={{ marginTop: 12 }}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="new channel"
          style={{ width: "60%", padding: 6 }}
        />
        <button
          onClick={() => {
            if (!newName.trim()) return;
            onCreate?.(newName.trim());
            setNewName("");
          }}
          style={{ marginLeft: 6, padding: "6px 8px" }}
        >
          Add
        </button>
      </div>
    </div>
  );
};

export default ChannelList;
