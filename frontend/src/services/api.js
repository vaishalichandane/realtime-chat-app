const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

async function fetchHistory() {
  const res = await fetch(`${API_URL}/messages`);
  if (!res.ok) {
    throw new Error(`Failed to fetch history: ${res.status}`);
  }
  return res.json();
}

async function sendMessageRest(sender, text) {
  const res = await fetch(`${API_URL}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sender, text }),
  });
  if (!res.ok) {
    throw new Error(`Failed to send message: ${res.status}`);
  }
  return res.json();
}

export { fetchHistory, sendMessageRest };
