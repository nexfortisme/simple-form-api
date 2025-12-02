import * as jwt from "@hig/jwt";
import { Context, Hono } from "hono";
import { getCookie, deleteCookie, setCookie } from "hono/cookie";
import { pbkdf2Sync, randomBytes, randomUUID } from "node:crypto";

import { createUser, doesUserExist, getUserForLogin } from "./users.ts";

const ITERATIONS = 1000;
const KEY_LENGTH = 64;
const DIGEST = "sha512";

const auth = new Hono();

const register = async (c: Context) => {

    const reqBody = await c.req.json();
    
    const { username, display_name, email, password } = reqBody;

    let userAlreadyExists = false;
    try {
        userAlreadyExists = doesUserExist(email, username);
    } catch (error) {
        console.error("Error checking if user exists:", error);
        return c.json({ message: "Internal Server Error" }, 500);
    }

    if (userAlreadyExists) {
        return c.json({ message: "User with given email or username already exists" }, 409);
    }

    const salt = randomBytes(16).toString("hex");
    const hashedPassword = pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString("hex");
    const newUserId = randomUUID();

    const createdUser = createUser(newUserId, username, display_name, email, hashedPassword, salt);

    if (!createdUser) {
        return c.text("Error Creating User", 500);
    }

    console.log('Created User:', createdUser);

    return c.json({ message: "User registered successfully", user: { id: createdUser.id, username: createdUser.username, display_name: createdUser.display_name, email: createdUser.email } }, 201);
}

const login = async (c: Context) => {

    const reqBody = await c.req.json();
    const { email, password } = reqBody;

    const dbUser = getUserForLogin(email);
    if (!dbUser) {
        return c.text("Invalid email or password", 401);
    }

    const hashedInputPassword = pbkdf2Sync(password, dbUser.password_salt, ITERATIONS, KEY_LENGTH, DIGEST).toString("hex");

    if (hashedInputPassword !== dbUser.password) {
        return c.text("Invalid email or password", 401);
    }

    const cookiePayload = {
        iss : "simple-form-api",
        exp: Date.now() + 1000 * 60 * 60 * 24, // 1 day expiration
        user: JSON.stringify({
            id: dbUser.id,
            username: dbUser.username,
            display_name: dbUser.display_name,
            email: dbUser.email
        })
    }

    const userJWT = await jwt.encode(cookiePayload, Deno.env.get('JWT_SECRET') as string);

    setCookie(c, "auth_token", userJWT, {
        httpOnly: true,
        secure: true,
        sameSite: "Strict",
        maxAge: 60 * 60 * 24, // 1 day
        path: "/",
    });

    return c.text("Login successful", 200);
}

const logout = (c: Context) => {
    deleteCookie(c, "auth_token");
    return c.text("Logout successful", 200);
}

const validate = async (c: Context) => {

    const authToken = getCookie(c, "auth_token");

    if (!authToken) {
        return c.text("No auth token found", 401);
    }

    try {
        const result = await jwt.verify(authToken, Deno.env.get('JWT_SECRET') as string);

        if (result == "invalid" || result == "expired"){
            return c.text("Invalid auth token", 401);
        } else {
            return c.text("Auth token is valid", 200);
        }
    } catch (_error) {
        return c.text("Invalid auth token", 401);
    }
}

auth.post("/register", register);
auth.post("/login", login);
auth.post("/logout", logout);
auth.get("/validate", validate);

export default auth;