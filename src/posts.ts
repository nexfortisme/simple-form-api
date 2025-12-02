import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => c.json({ message: "This is the posts endpoint" }));
app.get("/:id", (c) => {
  const { id } = c.req.param();
  return c.json({ message: `This is the post with id: ${id}` });
});

app.post("/", async (c) => {
  const body = await c.req.json();
  return c.json({ message: "Post created", data: body });
});

export default app;
