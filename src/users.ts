import { Context } from "hono";
import db from "./database.ts";

export const getUser = async (c: Context) => {
};

export const getUserForLogin = (email: string) => {
  const statement = db.prepare("SELECT * FROM users WHERE email = ?");
  const user = statement.get(email) as User | undefined;
  return user;
};

// Will only ever get called from auth/register
export const createUser = (
  id: string,
  username: string,
  display_name: string,
  email: string,
  password: string,
  password_salt: string,
) => {
  const statement = db.prepare(
    "INSERT INTO users (id, username, display_name, email, password, password_salt) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const statementResult = statement.run(
    id,
    username,
    display_name,
    email,
    password,
    password_salt,
  );

  return db.prepare("SELECT * FROM users WHERE id = ?").get(
    statementResult.lastInsertRowid,
  ) as User | undefined;
};

export const updateUser = async (c: Context) => {
};

export const deleteUser = async (c: Context) => {
  return c.text("Not Implemented", 501);
};

export function doesUserExist(email: string, username: string): boolean {
  const statement = db.prepare(
    "SELECT COUNT(*) as count FROM users WHERE email = ? OR username = ?",
  );
  const result = statement.get(email, username) as { count: number };
  return result.count > 0;
}

export function initUsersTable() {
  const createTableQuery = `
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            display_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            password_salt TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `;
  db.exec(createTableQuery);
}

export interface User {
  id: string; // UUID
  username: string;
  display_name: string;
  email: string;
  password: string;
  password_salt: string;
  created_at: string;
  updated_at: string;
}
