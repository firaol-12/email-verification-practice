"use client";

import { useEffect, useRef, useState } from "react";
import CatAndMouse, { type Mood } from "@/components/CatAndMouse";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [focus, setFocus] = useState<"email" | "password" | null>(null);
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (typingTimer.current) clearTimeout(typingTimer.current);
  }, []);

  function markTyping() {
    setTyping(true);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => setTyping(false), 400);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Better Auth hashes the password on the server and creates the user
    // with emailVerified = false.
    const { error } = await authClient.signUp.email({
      email,
      password,
      name: email.split("@")[0], // Better Auth requires a name
    });

    setLoading(false);
    if (error) {
      setError(error.message ?? "Something went wrong");
      return;
    }
    setDone(true);
  }

  const mood: Mood = done ? "success" : focus ?? "idle";

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="grid w-full max-w-3xl overflow-hidden rounded-[2rem] shadow-[0_30px_60px_rgba(0,0,0,0.45)] md:grid-cols-2">
        {/* Left: animated characters */}
        <div className="relative h-72 md:h-auto md:min-h-[480px]">
          <CatAndMouse mood={mood} emailLength={email.length} typing={typing} />
        </div>

        {/* Right: form */}
        <div className="relative flex flex-col bg-[#2b3f7a] px-10 py-8 text-white">
          <button
            type="button"
            aria-label="Menu"
            className="absolute right-8 top-8 flex flex-col gap-1.5"
          >
            <span className="block h-0.5 w-6 bg-white" />
            <span className="block h-0.5 w-6 bg-white" />
            <span className="block h-0.5 w-6 bg-white" />
          </button>

          <div className="mt-12 flex justify-center">
            <span className="rounded-full border-2 border-white px-4 py-0.5 text-lg font-bold tracking-wide">
              MailPaw
            </span>
          </div>

          {done ? (
            <div className="mt-10 text-center">
              <h1 className="text-3xl font-light">Welcome aboard!</h1>
              <p className="mt-4 text-sm text-white/80">
                Account created for <span className="font-semibold">{email}</span>.
                <br />
                Your email is not verified yet.
              </p>
            </div>
          ) : (
            <>
              <h1 className="mt-8 text-center text-3xl font-light">Create account</h1>

              <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
                <label className="flex items-center gap-2 border-b border-white/40 pb-1 text-xs text-white/70 focus-within:border-[#ffc93c]">
                  Email:
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      markTyping();
                    }}
                    onFocus={() => setFocus("email")}
                    onBlur={() => setFocus(null)}
                    placeholder="you@example.com"
                    className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none"
                  />
                </label>

                <label className="flex items-center gap-2 border-b border-white/40 pb-1 text-xs text-white/70 focus-within:border-[#ffc93c]">
                  Password:
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      markTyping();
                    }}
                    onFocus={() => setFocus("password")}
                    onBlur={() => setFocus(null)}
                    placeholder="at least 8 characters"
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
                  {loading ? "Creating..." : "Sign Up"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
