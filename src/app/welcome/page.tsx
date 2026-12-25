import { Suspense } from "react";
import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const metadata = { title: "MailPaw – Welcome" };

const EDGE_FADE =
  "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%), linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)";

// Reads the session on every request. Sends visitors who aren't signed in back to "/".
async function SignedInEmail() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");
  return <span className="break-all font-semibold text-white">{session.user.email}</span>;
}

export default function WelcomePage() {
  return (
    // Background colors are sampled from the photo so its edges blend in.
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(135deg,#c41019_0%,#e71b26_45%,#ff363e_100%)] text-white">
      {/* soft glow behind the characters */}
      <div className="pointer-events-none absolute -right-32 top-1/2 h-[42rem] w-[42rem] -translate-y-1/2 rounded-full bg-[#ff5a5f]/40 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col items-center px-6 pt-10 md:flex-row md:gap-8 md:px-10 md:pt-0">
        {/* Text */}
        <section className="z-10 flex flex-1 flex-col items-center text-center md:items-start md:text-left">
          <span className="rounded-full border-2 border-white px-4 py-0.5 text-lg font-bold tracking-wide">
            MailPaw
          </span>

          <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium backdrop-blur">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#ffc93c] text-xs font-bold text-[#7a0d12]">
              ✓
            </span>
            Email verified successfully
          </p>

          <h1 className="mt-5 text-5xl font-extrabold leading-tight tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.25)] md:text-7xl">
            Welcome
            <br />
            aboard!
          </h1>

          <p className="mt-5 max-w-md text-base text-white/85 md:text-lg">
            Your account is ready and you&apos;re signed in as{" "}
            <Suspense
              fallback={<span className="inline-block h-4 w-40 animate-pulse rounded bg-white/30 align-middle" />}
            >
              <SignedInEmail />
            </Suspense>
            .
          </p>
        </section>

        {/* Picture */}
        <div className="relative mt-6 aspect-[736/1313] w-64 shrink-0 self-center sm:w-72 md:mt-0 md:h-screen md:w-auto md:max-h-[900px]">
          <Image
            src="/welcome-hero.webp"
            alt="Tom and Jerry jumping with joy"
            fill
            preload
            sizes="(min-width: 768px) 505px, 288px"
            className="object-contain object-bottom"
            // Fade the photo's edges into the page background
            style={{
              maskImage: EDGE_FADE,
              WebkitMaskImage: EDGE_FADE,
              maskComposite: "intersect",
              WebkitMaskComposite: "source-in",
            }}
          />
        </div>
      </div>
    </main>
  );
}
