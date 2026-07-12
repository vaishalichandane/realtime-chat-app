import React, { useState } from "react";

function Login({ onLogin }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();

    if (!trimmed) {
      setError("Enter a username to continue.");
      return;
    }
    if (trimmed.length > 30) {
      setError("Username is too long (max 30 characters).");
      return;
    }

    onLogin(trimmed);
  }

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Chat App</h1>
        <p className="login-subtitle">Enter a username to join the chat.</p>
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError("");
          }}
          placeholder="e.g. vaishali"
          autoFocus
        />
        {error && <p className="login-error">{error}</p>}
        <button type="submit">Join Chat</button>
      </form>
    </div>
  );
}

export default Login;
