"use client";

import { useEffect, useRef, useState } from "react";

export type Mood = "idle" | "email" | "password" | "success";

type Props = {
  mood: Mood;
  emailLength: number;
  typing: boolean;
};

const MAX_PUPIL = 11;

/**
 * Original characters: "Whisk" the ginger cat and "Crumb" the little mouse.
 * - Pupils follow the cursor (or read along the email as you type)
 * - Paws cover the eyes while the password field is focused
 * - Crumb hides behind Whisk's head when the password is focused
 * - Both celebrate after a successful sign-up
 */
export default function CatAndMouse({ mood, emailLength, typing }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });

  useEffect(() => {
    function onMove(e: MouseEvent) {
      const svg = svgRef.current;
      if (!svg) return;
      const r = svg.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      const k = Math.min(MAX_PUPIL, dist / 25) / dist;
      setCursor({ x: dx * k, y: dy * k });
    }
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Where the pupils should look
  let look = cursor;
  if (mood === "email") {
    // read along the email field (form is to the right, slightly lower)
    const t = Math.min(emailLength, 30) / 30;
    look = { x: -2 + t * (MAX_PUPIL + 2), y: 7 };
  }

  const coverEyes = mood === "password";
  const happy = mood === "success";
  const pupilTransform = `translate(${look.x} ${look.y})`;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 500"
      className="h-full w-full"
      role="img"
      aria-label="Whisk the cat and Crumb the mouse"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8ecae6" />
          <stop offset="100%" stopColor="#d7f0fa" />
        </linearGradient>
        <radialGradient id="fur" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#ffb870" />
          <stop offset="100%" stopColor="#e98a3a" />
        </radialGradient>
        <clipPath id="eyeL">
          <ellipse cx="135" cy="275" rx="46" ry="52" />
        </clipPath>
        <clipPath id="eyeR">
          <ellipse cx="265" cy="275" rx="46" ry="52" />
        </clipPath>
      </defs>

      <rect width="400" height="500" fill="url(#sky)" />

      {/* ---------- Crumb the mouse (behind the head so it can hide) ---------- */}
      <g
        className="mouse"
        style={{
          transform: coverEyes ? "translateY(120px)" : "translateY(0)",
        }}
      >
        <g className={`${happy ? "celebrate" : "mouse-bob"} ${typing ? "typing" : ""}`}>
          {/* tail */}
          <path
            className="mouse-tail"
            d="M232 150 C 270 150, 275 115, 300 120 S 330 100, 325 85"
            stroke="#e7a4b4"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          {/* body */}
          <ellipse cx="205" cy="148" rx="34" ry="26" fill="#f3ece4" />
          {/* ears */}
          <g className="mouse-ear">
            <circle cx="180" cy="88" r="20" fill="#d8c8b8" />
            <circle cx="180" cy="88" r="12" fill="#f7b8c6" />
          </g>
          <g className="mouse-ear">
            <circle cx="226" cy="88" r="20" fill="#d8c8b8" />
            <circle cx="226" cy="88" r="12" fill="#f7b8c6" />
          </g>
          {/* head */}
          <ellipse cx="203" cy="112" rx="28" ry="25" fill="#f3ece4" />
          {/* eyes */}
          {happy ? (
            <>
              <path d="M188 108 q5 -6 10 0" stroke="#2b2b2b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <path d="M208 108 q5 -6 10 0" stroke="#2b2b2b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <g className="pupil" transform={`translate(${look.x / 4} ${look.y / 4})`}>
              <circle cx="193" cy="108" r="4" fill="#2b2b2b" />
              <circle cx="213" cy="108" r="4" fill="#2b2b2b" />
              <circle cx="194.5" cy="106.5" r="1.3" fill="#fff" />
              <circle cx="214.5" cy="106.5" r="1.3" fill="#fff" />
            </g>
          )}
          {/* nose + cheeks */}
          <circle cx="203" cy="120" r="4" fill="#e76f8a" />
          <circle cx="186" cy="122" r="4" fill="#f7b8c6" opacity="0.7" />
          <circle cx="220" cy="122" r="4" fill="#f7b8c6" opacity="0.7" />
          {/* tiny envelope Crumb is holding */}
          <g transform="translate(212 136) rotate(-8)">
            <rect width="26" height="18" rx="2" fill="#fff" stroke="#c9b8a8" />
            <path d="M0 0 L13 10 L26 0" fill="none" stroke="#c9b8a8" />
          </g>
          {/* paws on envelope */}
          <circle cx="214" cy="146" r="5" fill="#e4d8cc" />
          <circle cx="236" cy="142" r="5" fill="#e4d8cc" />
        </g>
      </g>

      {/* ---------- Whisk the cat ---------- */}
      <g className={happy ? "celebrate" : ""}>
        <g className="cat-head">
          {/* ears */}
          <path d="M45 230 L70 95 L165 170 Z" fill="#e98a3a" />
          <path d="M70 205 L82 125 L140 172 Z" fill="#ffd1dc" />
          <path d="M355 230 L330 95 L235 170 Z" fill="#e98a3a" />
          <path d="M330 205 L318 125 L260 172 Z" fill="#ffd1dc" />

          {/* head */}
          <ellipse cx="200" cy="320" rx="185" ry="165" fill="url(#fur)" />

          {/* forehead stripes */}
          <path d="M200 160 q-8 30 0 55 q8 -25 0 -55" fill="#c96a1e" />
          <path d="M165 168 q-14 22 -6 45 q12 -20 6 -45" fill="#c96a1e" />
          <path d="M235 168 q14 22 6 45 q-12 -20 -6 -45" fill="#c96a1e" />
          {/* cheek stripes */}
          <path d="M18 320 q30 -6 48 6 q-26 4 -48 -6" fill="#c96a1e" />
          <path d="M22 350 q28 -2 44 10 q-24 0 -44 -10" fill="#c96a1e" />
          <path d="M382 320 q-30 -6 -48 6 q26 4 48 -6" fill="#c96a1e" />
          <path d="M378 350 q-28 -2 -44 10 q24 0 44 -10" fill="#c96a1e" />

          {/* eyes */}
          {happy ? (
            <>
              <path d="M95 285 q40 -45 80 0" stroke="#3a2412" strokeWidth="9" fill="none" strokeLinecap="round" />
              <path d="M225 285 q40 -45 80 0" stroke="#3a2412" strokeWidth="9" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <g className="cat-eye">
                <ellipse cx="135" cy="275" rx="46" ry="52" fill="#fffdf5" stroke="#3a2412" strokeWidth="4" />
                <g clipPath="url(#eyeL)">
                  <g className="pupil" transform={pupilTransform}>
                    <circle cx="135" cy="280" r="27" fill="#4caf7a" />
                    <ellipse cx="135" cy="280" rx="9" ry="20" fill="#1b1b1b" />
                    <circle cx="144" cy="268" r="6" fill="#fff" />
                  </g>
                </g>
              </g>
              <g className="cat-eye">
                <ellipse cx="265" cy="275" rx="46" ry="52" fill="#fffdf5" stroke="#3a2412" strokeWidth="4" />
                <g clipPath="url(#eyeR)">
                  <g className="pupil" transform={pupilTransform}>
                    <circle cx="265" cy="280" r="27" fill="#4caf7a" />
                    <ellipse cx="265" cy="280" rx="9" ry="20" fill="#1b1b1b" />
                    <circle cx="274" cy="268" r="6" fill="#fff" />
                  </g>
                </g>
              </g>
            </>
          )}
          {/* eyebrows */}
          <path
            d={coverEyes ? "M95 205 q40 -10 75 10" : "M95 210 q40 -25 75 0"}
            stroke="#3a2412"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={coverEyes ? "M230 215 q35 -20 75 -10" : "M230 210 q35 -25 75 0"}
            stroke="#3a2412"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
          />

          {/* muzzle */}
          <ellipse cx="168" cy="385" rx="52" ry="40" fill="#fff4e6" />
          <ellipse cx="232" cy="385" rx="52" ry="40" fill="#fff4e6" />
          {/* nose */}
          <path d="M182 352 h36 q4 0 1 5 l-14 15 q-5 4 -10 0 l-14 -15 q-3 -5 1 -5z" fill="#e76f8a" />
          {/* mouth */}
          <path
            d={happy ? "M165 385 q35 45 70 0" : "M200 372 v12 q-15 18 -32 6 M200 384 q15 18 32 6"}
            stroke="#3a2412"
            strokeWidth="5"
            fill={happy ? "#c0392b" : "none"}
            strokeLinecap="round"
          />
          {/* whiskers */}
          <g stroke="#3a2412" strokeWidth="3" strokeLinecap="round">
            <line x1="120" y1="380" x2="20" y2="365" />
            <line x1="120" y1="395" x2="22" y2="400" />
            <line x1="280" y1="380" x2="380" y2="365" />
            <line x1="280" y1="395" x2="378" y2="400" />
          </g>
        </g>

        {/* paws (slide up over the eyes on password focus) */}
        {[
          { cx: 135, tilt: -10 },
          { cx: 265, tilt: 10 },
        ].map((p) => (
          <g
            key={p.cx}
            className="paw"
            style={{ transform: coverEyes ? "translateY(0)" : "translateY(260px)" }}
          >
            <g transform={`rotate(${p.tilt} ${p.cx} 285)`}>
              <ellipse cx={p.cx} cy="290" rx="62" ry="58" fill="#f4a259" stroke="#c96a1e" strokeWidth="4" />
              <ellipse cx={p.cx} cy="305" rx="22" ry="17" fill="#ffd1dc" />
              <circle cx={p.cx - 26} cy="275" r="9" fill="#ffd1dc" />
              <circle cx={p.cx - 9} cy="263" r="9" fill="#ffd1dc" />
              <circle cx={p.cx + 9} cy="263" r="9" fill="#ffd1dc" />
              <circle cx={p.cx + 26} cy="275" r="9" fill="#ffd1dc" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
