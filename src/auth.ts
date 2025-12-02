import { Hono, Context } from "hono";
import db from "./database.ts";
import { createUser, doesUserExist, getUserForLogin } from "./users.ts";
import { pbkdf2Sync, randomBytes, randomUUID } from "node:crypto";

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
        user: {
            id: dbUser.id,
            username: dbUser.username,
            display_name: dbUser.display_name,
            email: dbUser.email
        }
    }

    // const userJWT = 

}

const logout = async (c: Context) => {
}

const validate = async (c: Context) => {
}

auth.post("/register", register);
auth.post("/login", login);
auth.post("/logout", logout);
auth.get("/validate", validate);

export default auth;