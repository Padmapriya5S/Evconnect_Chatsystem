// frontend/src/components/UserList.tsx
import React from "react";

const UserList: React.FC<{ users: string[]; title?: string }> = ({ users, title = "Online" }) => {
  return (
    <div style={{ width: 200, padding: 12, borderLeft: "1px solid #374151" }}>
      <h3 style={{ marginBottom: 8, fontWeight: 700 }}>{title}</h3>
      {users.length === 0 ? (
        <div style={{ color: "#9CA3AF" }}>No one here</div>
      ) : (
        users.map((u) => (
          <div key={u} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#34D399" }} />
            <div style={{ fontSize: 14 }}>{u}</div>
          </div>
        ))
      )}
    </div>
  );
};

export default UserList;



