"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const CODE_LENGTH = 6;
const emptyCode = () => Array<string>(CODE_LENGTH).fill("");

export default function SignUpPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState<string[]>(emptyCode());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  // Asks the server to save the email (verified = false) and send a code.
  async function sendCode() {
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "sign-in",
    });
    return error;
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const error = await sendCode();
    setLoading(false);
    if (error) {
      setError(error.message ?? "Could not send the code");
      return;
    }
    setCode(emptyCode());
    setNotice(null);
    setStep("code");
  }

  // Checks the code. If correct, the server sets emailVerified = true and signs the user in.
  async function handleCodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    const { error } = await authClient.signIn.emailOtp({
      email,
      otp: code.join(""),
    });
    setLoading(false);
    if (error) {
      setError(error.message ?? "Invalid code");
      setCode(emptyCode());
      inputs.current[0]?.focus();
      return;
    }
    router.push("/welcome");
  }

  async function handleResend() {
    setError(null);
    setNotice(null);
    const error = await sendCode();
    if (error) {
      setError(error.message ?? "Could not resend the code");
      return;
    }
    setCode(emptyCode());
    setNotice("A new code is on its way.");
    inputs.current[0]?.focus();
  }

  // Put digits into the boxes starting at `start`, then focus the next empty box.
  function fillFrom(start: number, digits: string) {
    const next = [...code];
    let i = start;
    for (const d of digits) {
      if (i >= CODE_LENGTH) break;
      next[i++] = d;
    }
    setCode(next);
    inputs.current[Math.min(i, CODE_LENGTH - 1)]?.focus();
  }

  function handleChange(index: number, value: string) {
    const digits = value.replace(/\D/g, "");
    if (!digits) {
      const next = [...code];
      next[index] = "";
      setCode(next);
      return;
    }
    fillFrom(index, digits);
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  }

  // Pasting "123456" into any box fills all six.
  function handlePaste(index: number, e: React.ClipboardEvent<HTMLInputElement>) {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!digits) return;
    e.preventDefault();
    fillFrom(index, digits);
  }

  const codeComplete = code.every((d) => d !== "");

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="grid w-full max-w-3xl overflow-hidden rounded-[2rem] shadow-[0_30px_60px_rgba(0,0,0,0.45)] md:grid-cols-2">
        {/* Left: Tom & Jerry picture (static). The red matches the photo background. */}
        <div className="flex justify-center bg-[#ff0000] md:min-h-[480px]">
          {/* Phone: smaller box showing the whole picture. Desktop: fills the panel. */}
          <div className="relative aspect-[9/16] h-64 md:aspect-auto md:h-auto md:w-full">
            <Image
              src="/tom-and-jerry.jpg"
              alt="Tom and Jerry"
              fill
              preload
              sizes="(min-width: 768px) 384px, 144px"
              className="object-cover"
            />
          </div>
        </div>

        {/* Right: form */}
        <div className="relative flex flex-col bg-[#2b3f7a] px-10 py-8 text-white">
          <div className="mt-4 flex justify-center md:mt-12">
            <span className="rounded-full border-2 border-white px-4 py-0.5 text-lg font-bold tracking-wide">
              MailPaw
            </span>
          </div>

          {step === "email" ? (
            <>
              <h1 className="mt-8 text-center text-3xl font-light">Create account</h1>

              <form onSubmit={handleEmailSubmit} className="mt-8 flex flex-col gap-6">
                <label className="flex items-center gap-2 border-b border-white/40 pb-1 text-xs text-white/70 focus-within:border-[#ffc93c]">
                  Email:
                  <input
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none"
                  />
                </label>

                {error && (
                  <p role="alert" className="-mt-2 text-center text-sm text-[#ffc93c]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mx-auto w-52 rounded-full bg-[#ffc93c] py-2 text-sm font-medium text-[#1d2b53] shadow-md transition hover:-translate-y-0.5 hover:bg-[#ffd666] disabled:opacity-60"
                >
                  {loading ? "Sending code..." : "Continue"}
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="mt-8 text-center text-3xl font-light">Check your email</h1>
              <p className="mt-3 text-center text-sm text-white/70">
                Enter the code we sent to
                <br />
                <span className="font-semibold text-white">{email}</span>
              </p>

              <form onSubmit={handleCodeSubmit} className="mt-6 flex flex-col gap-6">
                <div className="flex justify-center gap-2">
                  {code.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={i === 0 ? "one-time-code" : "off"}
                      autoFocus={i === 0}
                      maxLength={CODE_LENGTH}
                      aria-label={`Digit ${i + 1}`}
                      value={digit}
                      onChange={(e) => handleChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      onPaste={(e) => handlePaste(i, e)}
                      onFocus={(e) => e.target.select()}
                      className="h-12 w-10 rounded-lg border border-white/40 bg-white/10 text-center text-xl font-semibold text-white outline-none focus:border-[#ffc93c] focus:bg-white/20"
                    />
                  ))}
                </div>

                {error && (
                  <p role="alert" className="-mt-2 text-center text-sm text-[#ffc93c]">
                    {error}
                  </p>
                )}
                {notice && <p className="-mt-2 text-center text-sm text-white/80">{notice}</p>}

                <button
                  type="submit"
                  disabled={!codeComplete || loading}
                  className="mx-auto w-52 rounded-full bg-[#ffc93c] py-2 text-sm font-medium text-[#1d2b53] shadow-md transition hover:-translate-y-0.5 hover:bg-[#ffd666] disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {loading ? "Checking..." : "Verify"}
                </button>
              </form>

              <div className="mt-6 flex flex-col items-center gap-2 text-xs text-white/70">
                <p>
                  Didn&apos;t get it?{" "}
                  <button type="button" onClick={handleResend} className="text-white underline hover:text-[#ffc93c]">
                    Resend code
                  </button>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setNotice(null);
                    setStep("email");
                  }}
                  className="underline hover:text-[#ffc93c]"
                >
                  Use a different email
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
