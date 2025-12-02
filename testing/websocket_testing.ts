import { Context, Hono } from "hono";

const app = new Hono();

const rooms = new Map<string, Set<WebSocket>>();

app.get("/ws/:roomId", (c: Context) => {
  const roomId = c.req.param("roomId");

  console.log(`Client connecting to room: ${roomId}`);

  if(!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }

  const { socket, response } = Deno.upgradeWebSocket(c.req.raw);

  socket.onopen = () => {
    console.log("Client Connected.");
    rooms.get(roomId)?.add(socket);

    socket.send("Welcome to the WebSocket chat room: " + roomId);
  };

  socket.onmessage = (event) => {
    const message = String(event.data);
    console.log(`Room ${roomId} message:`, message);

    const payload = JSON.stringify({
      type: "message",
      roomId,
      text: message,
    });

    // Broadcast ONLY to this room
    for (const client of rooms.get(roomId)!) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  };

  socket.onclose = () => {

    

    console.log(`Client left room: ${roomId}`);
    rooms.get(roomId)!.delete(socket);

    // Remove empty rooms for cleanliness
    if (rooms.get(roomId)!.size === 0) {
      rooms.delete(roomId);
    }
  };

  socket.onerror = (err) => {
    console.error("WebSocket error:", err);
    rooms.get(roomId)!.delete(socket);
  };

  return response;
});

export default app;
