import React from "react";

function TypingIndicator({ typingUser, currentUser }) {
  if (!typingUser || typingUser === currentUser) return null;

  return (
    <div className="typing-indicator">
      <span>{typingUser} is typing</span>
      <span className="typing-dots">
        <span>.</span>
        <span>.</span>
        <span>.</span>
      </span>
    </div>
  );
}

export default TypingIndicator;
