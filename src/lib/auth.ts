import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";
import Database from "better-sqlite3";
import { after } from "next/server";
import { Pool } from "pg";
import { sendCodeEmail } from "./email";

// Database:
//  - DATABASE_URL set (Vercel + Neon Postgres) -> use Postgres
//  - not set (your computer)                  -> use the local sqlite.db file
// Vercel can't use a SQLite file: it isn't deployed and the servers don't keep files.
const database = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Database("./sqlite.db");

// Email-code-only sign up / sign in (no passwords).
//
// Flow:
//  1. User enters email -> sendVerificationOTP below runs:
//     - saves the user with emailVerified = false (if new)
//     - Better Auth generates a 6-digit code and stores a hash of it
//       in the `verification` table (expires in 5 minutes)
//     - the code is sent with sendCodeEmail()
//  2. User enters the code -> Better Auth checks it (max 3 wrong tries),
//     sets emailVerified = true and signs the user in.
export const auth = betterAuth({
  database,
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 5 * 60,
      allowedAttempts: 3,
      storeOTP: "hashed",
      async sendVerificationOTP({ email, otp, type }, ctx) {
        if (type === "sign-in" && ctx) {
          const existing = await ctx.context.internalAdapter.findUserByEmail(email);
          if (!existing) {
            await ctx.context.internalAdapter.createUser({
              email,
              name: email.split("@")[0],
              emailVerified: false,
            }, { method: "email-otp" });
          }
        }
        // Sent after the response (recommended by Better Auth to avoid timing attacks).
        // after() keeps the Vercel function alive until the email is sent.
        after(() => sendCodeEmail(email, otp));
      },
    }),
  ],
});
