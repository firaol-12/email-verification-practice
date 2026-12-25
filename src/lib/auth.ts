import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";
import Database from "better-sqlite3";
import { sendCodeEmail } from "./email";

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
  database: new Database("./sqlite.db"),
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
        // Not awaited on purpose (recommended by Better Auth to avoid timing attacks).
        void sendCodeEmail(email, otp);
      },
    }),
  ],
});
