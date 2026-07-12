import React, { useState, useRef, useCallback } from "react";

const TYPING_TIMEOUT_MS = 1500;

function MessageInput({ onSend, onTyping }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const typingTimeoutRef = useRef(null);

  const handleChange = useCallback(
    (e) => {
      setText(e.target.value);
      onTyping(true);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
      }, TYPING_TIMEOUT_MS);
    },
    [onTyping]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    try {
      await onSend(trimmed);
      setText("");
      onTyping(false);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    } catch (err) {
      // Keep the draft text so the user doesn't lose what they typed.
      console.error("[MessageInput] send failed:", err.message);
      alert("Message failed to send. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="message-input-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={handleChange}
        placeholder="Type a message..."
        maxLength={2000}
      />
      <button type="submit" disabled={sending || !text.trim()}>
        {sending ? "Sending..." : "Send"}
      </button>
    </form>
  );
}

export default MessageInput;
