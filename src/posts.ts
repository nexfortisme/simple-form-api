import { Hono } from "hono";

const app = new Hono();

// All Posts - /
// Single Post - /:id
// Create Post - /
// Update Post - /:id
// Delete Post - /:id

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

export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
}