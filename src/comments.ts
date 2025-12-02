import { Hono } from "hono";


const app = new Hono();

// Get - /:postId
// Create - /:postId
// Update - /:commentId
// Delete - /:commentId

export interface Comment {
    id: string;
    postId: string;
    parentComment: string | null;
    comment: string;
    createUser: string;
    createdAt: Date;
    updateUser: string;
    updatedAt: Date;
}