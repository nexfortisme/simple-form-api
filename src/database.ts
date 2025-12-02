import { DatabaseSync } from "node:sqlite";
import { initUsersTable } from "./users.ts";

const db = new DatabaseSync("sfa_dev.db");

function initDB() {
    initUsersTable();
}

export { initDB };
export default db;