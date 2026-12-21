import { betterAuth } from "better-auth";
import Database from "better-sqlite3";

// Better Auth stores:
//  - user.email + user.emailVerified (defaults to false)
//  - account.password (hashed with scrypt by Better Auth, never plain text)
export const auth = betterAuth({
  database: new Database("./sqlite.db"),
  emailAndPassword: {
    enabled: true,
  },
});
