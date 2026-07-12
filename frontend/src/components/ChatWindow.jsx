import React, { useEffect, useState } from "react";
import useSocket from "../hooks/useSocket";
import { fetchHistory } from "../services/api";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import TypingIndicator from "./TypingIndicator";
import OnlineUsers from "./OnlineUsers";

function ChatWindow({ username, onLogout }) {
  const {
    connected,
    messages,
    onlineUsers,
    typingUser,
    sendMessage,
    setTyping,
    setInitialMessages,
  } = useSocket(username);

  const [historyError, setHistoryError] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      try {
        const history = await fetchHistory();
        if (!cancelled) {
          setInitialMessages(history);
        }
      } catch (err) {
        console.error("[ChatWindow] failed to load history:", err.message);
        if (!cancelled) {
          setHistoryError("Could not load previous messages. New messages will still work.");
        }
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [setInitialMessages]);

  return (
    <div className="chat-window">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div>
            <strong>{username}</strong>
            <div className={`connection-status ${connected ? "online" : "offline"}`}>
              {connected ? "Connected" : "Reconnecting..."}
            </div>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            Log out
          </button>
        </div>
        <OnlineUsers users={onlineUsers} currentUser={username} />
      </aside>

      <main className="chat-main">
        {historyError && <div className="banner banner-warning">{historyError}</div>}
        {loadingHistory ? (
          <div className="message-list empty-state">
            <p>Loading messages...</p>
          </div>
        ) : (
          <MessageList messages={messages} currentUser={username} />
        )}
        <TypingIndicator typingUser={typingUser} currentUser={username} />
        <MessageInput onSend={sendMessage} onTyping={setTyping} />
      </main>
    </div>
  );
}

export default ChatWindow;
