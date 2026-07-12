import React, { useEffect, useRef } from "react";

function formatTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function MessageList({ messages, currentUser }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="message-list empty-state">
        <p>No messages yet. Say hello.</p>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((msg) => {
        const isOwn = msg.sender === currentUser;
        return (
          <div
            key={msg._id || `${msg.sender}-${msg.createdAt}-${msg.text}`}
            className={`message-row ${isOwn ? "own" : "other"}`}
          >
            <div className="message-bubble">
              {!isOwn && <div className="message-sender">{msg.sender}</div>}
              <div className="message-text">{msg.text}</div>
              <div className="message-meta">
                <span className="message-time">{formatTime(msg.createdAt)}</span>
                {isOwn && msg.status && (
                  <span className="message-status">{msg.status}</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}

export default MessageList;
