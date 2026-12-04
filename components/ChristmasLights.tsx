"use client";

/**
 * TEMPORARY — Christmas 2026 header lights.
 * Active until 2026-12-26T00:00:00-05:00 (America/New_York).
 * Runtime-checked so static pages expire without a redeploy.
 * Remove this file and its Navbar mount after the season if desired.
 */

import { useEffect, useState, type CSSProperties } from "react";

/** Hides at midnight Dec 26, 2026 Eastern (EST). */
export const CHRISTMAS_LIGHTS_2026_END_MS = Date.parse(
  "2026-12-26T00:00:00-05:00",
);

const BULB_COLORS = [
  { fill: "#e23b3b", glow: "rgba(226, 59, 59, 0.7)" },
  { fill: "#2f9e4a", glow: "rgba(47, 158, 74, 0.7)" },
  { fill: "#fff3c4", glow: "rgba(255, 243, 196, 0.8)" },
  { fill: "#3b6fd6", glow: "rgba(59, 111, 214, 0.7)" },
  { fill: "#e6a12e", glow: "rgba(230, 161, 46, 0.75)" },
] as const;

type Bulb = {
  colorIndex: number;
  delay: number;
  duration: number;
  drop: number;
  hideBelow?: "sm" | "md";
};

/** Deterministic bulb sequence — staggered twinkle + slight hang variation. */
const BULBS: Bulb[] = [
  { colorIndex: 0, delay: 0.2, duration: 2.8, drop: 2 },
  { colorIndex: 2, delay: 1.1, duration: 3.4, drop: 5, hideBelow: "sm" },
  { colorIndex: 1, delay: 0.6, duration: 2.5, drop: 1 },
  { colorIndex: 3, delay: 1.8, duration: 3.1, drop: 4 },
  { colorIndex: 4, delay: 0.4, duration: 2.9, drop: 2, hideBelow: "sm" },
  { colorIndex: 0, delay: 2.2, duration: 3.6, drop: 6 },
  { colorIndex: 2, delay: 0.9, duration: 2.7, drop: 3 },
  { colorIndex: 1, delay: 1.5, duration: 3.2, drop: 1, hideBelow: "md" },
  { colorIndex: 4, delay: 0.1, duration: 2.6, drop: 5 },
  { colorIndex: 3, delay: 2.0, duration: 3.5, drop: 2 },
  { colorIndex: 0, delay: 1.3, duration: 2.8, drop: 4, hideBelow: "sm" },
  { colorIndex: 2, delay: 0.7, duration: 3.0, drop: 1 },
  { colorIndex: 1, delay: 1.9, duration: 2.4, drop: 6 },
  { colorIndex: 4, delay: 0.3, duration: 3.3, drop: 3, hideBelow: "md" },
  { colorIndex: 3, delay: 2.4, duration: 2.9, drop: 2 },
  { colorIndex: 0, delay: 1.0, duration: 3.1, drop: 5 },
  { colorIndex: 2, delay: 0.5, duration: 2.6, drop: 1, hideBelow: "sm" },
  { colorIndex: 1, delay: 1.7, duration: 3.4, drop: 4 },
  { colorIndex: 4, delay: 2.1, duration: 2.7, drop: 2 },
  { colorIndex: 3, delay: 0.8, duration: 3.0, drop: 6, hideBelow: "md" },
  { colorIndex: 0, delay: 1.4, duration: 2.5, drop: 3 },
  { colorIndex: 2, delay: 2.3, duration: 3.2, drop: 1 },
  { colorIndex: 1, delay: 0.2, duration: 2.8, drop: 5, hideBelow: "sm" },
  { colorIndex: 4, delay: 1.6, duration: 3.0, drop: 2 },
  { colorIndex: 3, delay: 0.9, duration: 2.7, drop: 4, hideBelow: "md" },
  { colorIndex: 0, delay: 2.0, duration: 3.3, drop: 1 },
];

function isChristmasLightsActive(now = Date.now()): boolean {
  if (Number.isNaN(CHRISTMAS_LIGHTS_2026_END_MS)) return false;
  return now < CHRISTMAS_LIGHTS_2026_END_MS;
}

export function ChristmasLights() {
  // Start false to avoid hydration mismatch / flash after expiration.
  const [active, setActive] = useState(false);

  useEffect(() => {
    const sync = () => setActive(isChristmasLightsActive());
    sync();

    const intervalId = window.setInterval(sync, 30_000);

    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", sync);

    let timeoutId: number | undefined;
    const armExactTimeout = () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      const remaining = CHRISTMAS_LIGHTS_2026_END_MS - Date.now();
      if (remaining <= 0) {
        setActive(false);
        return;
      }
      const chunk = Math.min(remaining, 12 * 60 * 60 * 1000);
      timeoutId = window.setTimeout(() => {
        sync();
        armExactTimeout();
      }, chunk + 25);
    };
    armExactTimeout();

    return () => {
      window.clearInterval(intervalId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", sync);
    };
  }, []);

  if (!active) return null;

  return (
    <div
      className="christmas-lights-2026 pointer-events-none absolute inset-x-0 top-full z-[1] -translate-y-px overflow-visible"
      aria-hidden="true"
    >
      <div className="relative h-9 w-full sm:h-10 md:h-11">
        <svg
          className="pointer-events-none absolute inset-x-0 top-0 h-4 w-full"
          viewBox="0 0 100 8"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 2.4 C 10 5.2, 18 1.2, 28 3.6 S 45 6.2, 55 2.8 S 72 5.8, 82 3.2 S 93 5.4, 100 2.5"
            fill="none"
            stroke="rgba(14, 32, 18, 0.95)"
            strokeWidth="0.55"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <ul className="absolute inset-x-0 top-[3px] flex list-none items-start justify-between px-1 sm:px-2 md:px-3">
          {BULBS.map((bulb, index) => {
            const color = BULB_COLORS[bulb.colorIndex % BULB_COLORS.length];
            const hideClass =
              bulb.hideBelow === "sm"
                ? "hidden sm:block"
                : bulb.hideBelow === "md"
                  ? "hidden md:block"
                  : "";

            return (
              <li
                key={`xmas-bulb-${index}`}
                className={`relative flex w-0 flex-1 justify-center ${hideClass}`}
                style={{ paddingTop: `${bulb.drop}px` }}
              >
                <span className="relative block h-[22px] w-[10px] sm:h-[24px] sm:w-[11px]">
                  <span className="absolute left-1/2 top-0 h-[5px] w-[7px] -translate-x-1/2 rounded-[1px] bg-[#16351c] sm:h-[6px] sm:w-[8px]" />
                  <span
                    className="christmas-lights-2026-bulb absolute left-1/2 top-[4px] h-[16px] w-[9px] -translate-x-1/2 rounded-[45%] sm:top-[5px] sm:h-[18px] sm:w-[10px]"
                    style={
                      {
                        background: `radial-gradient(circle at 35% 28%, rgba(255,255,255,0.55), transparent 42%), ${color.fill}`,
                        "--xmas-glow": color.glow,
                        animationDelay: `${bulb.delay}s`,
                        animationDuration: `${bulb.duration}s`,
                      } as CSSProperties
                    }
                  />
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
