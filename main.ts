import { load } from "@std/dotenv";
import { Hono } from "hono";

import { initDB } from "./src/database.ts";
import posts from "./src/posts.ts";
import args from "./util.ts";

const app = new Hono();
await load({ export: true }); // This will load the .env file and set the environment variables

initDB();

// Routes
app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.get("/api/hello", (c) => {
  return c.json({
    ok: true,
    message: "Hello Hono!",
  });
});

app.route("/auth", await import("./src/auth.ts").then((mod) => mod.default));
app.route("/posts", posts);
app.route("/connect", await import("./testing/websocket_testing.ts").then((mod) => mod.default));

// Catch-all for undefined routes
app.notFound((c) => {
  return c.json({ message: "Route not found" }, 404);
});

// Global error handler
app.onError((err, c) => {
  console.error("Error occurred:", err);
  return c.json({ message: "Internal Server Error" }, 500);
});

Deno.serve({ port: args.port }, app.fetch);
