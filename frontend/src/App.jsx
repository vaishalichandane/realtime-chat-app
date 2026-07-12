import React, { useState } from "react";
import Login from "./components/Login";
import ChatWindow from "./components/ChatWindow";

const STORAGE_KEY = "chat-app-username";

function App() {
  const [username, setUsername] = useState(() => {
    // Persist the "session" across refreshes. This is dummy auth, not
    // real security, so localStorage is fine here.
    return localStorage.getItem(STORAGE_KEY) || "";
  });

  function handleLogin(name) {
    localStorage.setItem(STORAGE_KEY, name);
    setUsername(name);
  }

  function handleLogout() {
    localStorage.removeItem(STORAGE_KEY);
    setUsername("");
  }

  if (!username) {
    return <Login onLogin={handleLogin} />;
  }

  return <ChatWindow username={username} onLogout={handleLogout} key={username} />;
}

export default App;
