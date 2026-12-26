# MailPaw – Email Verification Practice

A practice project that copies how sites like GitHub and Vercel verify email addresses. There are no passwords. You enter your email, get a 6-digit code in your inbox, and paste it into the page. If the code is right, your email is marked as verified, you're signed in, and you land on a welcome page.

## Screenshots

### 1. Sign up with your email
![Sign-up page](docs/screenshots/1-sign-up.png)

### 2. Enter the code from your inbox
![Enter code page](docs/screenshots/2-enter-code.png)

### 3. Welcome page after verification
![Welcome page](docs/screenshots/3-welcome.png)

## How it works

1. The user enters an email. The server saves the user with `emailVerified = false`, creates a 6-digit code, and emails it.
2. The code is stored as a hash, expires after 5 minutes, and allows 3 wrong tries.
3. The user pastes the code into the six boxes. If it's correct, the server sets `emailVerified = true`, signs the user in, and opens `/welcome`.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) and TypeScript
- [Better Auth](https://better-auth.com) with the Email OTP plugin
- SQLite (`better-sqlite3`)
- Nodemailer with Gmail SMTP
- Tailwind CSS

## Run it locally

1. Install the packages:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in the values:
   - `BETTER_AUTH_SECRET`: create one with `openssl rand -base64 32`
   - `GMAIL_USER` and `GMAIL_APP_PASSWORD`: your Gmail address and a Google [app password](https://myaccount.google.com/apppasswords). If you leave them empty, the code is printed in the terminal instead of emailed.
3. Create the database tables:
   ```bash
   npx @better-auth/cli migrate --config src/lib/auth.ts
   ```
4. Start the app and open http://localhost:3000:
   ```bash
   npm run dev
   ```

## Main files

| File | What it does |
| --- | --- |
| `src/app/page.tsx` | Email step and code step |
| `src/app/welcome/page.tsx` | Welcome page, only for signed-in users |
| `src/lib/auth.ts` | Better Auth setup: code length, expiry, saving new users |
| `src/lib/email.ts` | Sends the code email |
| `src/lib/auth-client.ts` | Browser client used by the pages |

## Note

Tom and Jerry are copyrighted characters. The images are only used here for practice.
