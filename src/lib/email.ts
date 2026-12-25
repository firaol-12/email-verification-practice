import nodemailer from "nodemailer";

// Sends the verification code to the user's inbox with Gmail SMTP.
//
// Needs these in .env:
//   GMAIL_USER=yourname@gmail.com
//   GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx   (a Google "App password", not your normal password)
//
// If they are missing, the code is printed in the terminal instead, so local testing still works.

const user = process.env.GMAIL_USER;
const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");

const transporter =
  user && pass
    ? nodemailer.createTransport({ service: "gmail", auth: { user, pass } })
    : null;

export async function sendCodeEmail(email: string, code: string) {
  if (!transporter) {
    console.log(`\n📧 [no email settings] Verification code for ${email}: ${code}\n`);
    return;
  }

  try {
    await transporter.sendMail({
      from: `"MailPaw" <${user}>`,
      to: email,
      subject: `${code} is your MailPaw verification code`,
      text: `Your MailPaw verification code is ${code}.\n\nIt expires in 5 minutes. If you didn't ask for this, you can ignore this email.`,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:420px;margin:0 auto;padding:24px;background:#2b3f7a;color:#ffffff;border-radius:16px;text-align:center">
          <div style="display:inline-block;border:2px solid #ffffff;border-radius:999px;padding:2px 14px;font-weight:bold;font-size:18px">MailPaw</div>
          <h1 style="font-weight:300;font-size:24px;margin:24px 0 8px">Your verification code</h1>
          <p style="color:#d6dcef;font-size:14px;margin:0 0 20px">Copy this code and paste it on the sign-in page.</p>
          <div style="background:#ffc93c;color:#1d2b53;font-size:32px;font-weight:bold;letter-spacing:8px;padding:14px 0;border-radius:12px">${code}</div>
          <p style="color:#d6dcef;font-size:12px;margin:20px 0 0">This code expires in 5 minutes.<br>If you didn't ask for it, you can ignore this email.</p>
        </div>`,
    });
    console.log(`📧 Verification code sent to ${email}`);
  } catch (err) {
    // The request isn't awaited (see auth.ts), so log failures here.
    console.error(`📧 Could not send email to ${email}:`, err);
  }
}
