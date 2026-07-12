import React from "react";

function OnlineUsers({ users, currentUser }) {
  return (
    <div className="online-users">
      <h3>Online ({users.length})</h3>
      <ul>
        {users.map((user) => (
          <li key={user}>
            <span className="status-dot" />
            {user}
            {user === currentUser && " (you)"}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default OnlineUsers;
