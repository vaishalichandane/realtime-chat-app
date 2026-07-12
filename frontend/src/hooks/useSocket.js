import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || "http://localhost:5000";

// Wraps the raw socket.io-client instance in a small hook so components
// don't touch the socket directly. Keeps connection lifecycle, message
// state, typing state and presence state in one place.
function useSocket(username) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);

  useEffect(() => {
    if (!username) return;

    const socket = io(SOCKET_URL, {
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("user:join", username);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.error("[useSocket] connect_error:", err.message);
      setConnected(false);
    });

    socket.on("message:new", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("presence:update", (users) => {
      setOnlineUsers(users);
    });

    socket.on("typing:update", ({ username: typer, isTyping }) => {
      setTypingUser(isTyping ? typer : null);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [username]);

  const sendMessage = useCallback((text) => {
    return new Promise((resolve, reject) => {
      if (!socketRef.current) {
        reject(new Error("Socket not connected"));
        return;
      }
      socketRef.current.emit(
        "message:send",
        { sender: username, text },
        (ack) => {
          if (ack?.ok) {
            resolve(ack.message);
          } else {
            reject(new Error(ack?.error || "Failed to send message"));
          }
        }
      );
    });
  }, [username]);

  const setTyping = useCallback((isTyping) => {
    if (!socketRef.current) return;
    socketRef.current.emit(isTyping ? "typing:start" : "typing:stop", username);
  }, [username]);

  const setInitialMessages = useCallback((history) => {
    setMessages(history);
  }, []);

  return {
    connected,
    messages,
    onlineUsers,
    typingUser,
    sendMessage,
    setTyping,
    setInitialMessages,
  };
}

export default useSocket;
