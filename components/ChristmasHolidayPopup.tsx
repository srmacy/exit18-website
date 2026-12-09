"use client";

/**
 * TEMPORARY — Christmas 2026 holiday hours experience.
 * Santa flyover + holiday store hours modal.
 * Active until 2026-12-29T00:00:00-05:00 (America/New_York).
 * Independent of ChristmasLights (which expires 2026-12-26).
 *
 * Local replay (dev console):
 *   sessionStorage.removeItem('exit18-christmas-hours-2026-seen'); location.reload();
 */

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { siteContent } from "@/content/siteContent";

/** Hides at midnight Dec 29, 2026 Eastern (EST) — after Dec 28 holiday hours. */
export const CHRISTMAS_HOLIDAY_HOURS_2026_END_MS = Date.parse(
  "2026-12-29T00:00:00-05:00",
);

const SESSION_STORAGE_KEY = "exit18-christmas-hours-2026-seen";

const INITIAL_DELAY_MS = 2000;
const FLYOVER_MS = 1800;
/** Reveal modal when Santa reaches mid-viewport (~halfway through flyover). */
const REVEAL_AT_MS = 900;
const DIALOG_DEFER_POLL_MS = 400;
const DIALOG_DEFER_MAX_MS = 12_000;

type Phase =
  | "idle"
  | "waiting"
  | "flying"
  | "revealing"
  | "visible"
  | "dismissed";

/** In-memory fallback when sessionStorage is unavailable. */
let memorySeen = false;

function isHolidayExperienceActive(now = Date.now()): boolean {
  if (Number.isNaN(CHRISTMAS_HOLIDAY_HOURS_2026_END_MS)) return false;
  return now < CHRISTMAS_HOLIDAY_HOURS_2026_END_MS;
}

function hasSeenExperience(): boolean {
  try {
    return sessionStorage.getItem(SESSION_STORAGE_KEY) === "1";
  } catch {
    return memorySeen;
  }
}

function markExperienceSeen(): void {
  memorySeen = true;
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, "1");
  } catch {
    /* private mode / quota */
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** True if another modal dialog is already open (forms, tools, etc.). */
function hasOtherOpenDialog(): boolean {
  const dialogs = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
  return dialogs.length > 0;
}

const SCHEDULE = [
  {
    date: "Thursday, December 24",
    detail: "Christmas Eve",
    status: "Closing at 3:00 PM",
    closed: false,
  },
  {
    date: "Friday, December 25",
    detail: "Christmas Day",
    status: "CLOSED",
    closed: true,
  },
  {
    date: "Saturday, December 26",
    detail: null,
    status: "CLOSED",
    closed: true,
  },
  {
    date: "Sunday, December 27",
    detail: null,
    status: "CLOSED",
    closed: true,
  },
  {
    date: "Monday, December 28",
    detail: null,
    status: "CLOSED",
    closed: true,
  },
] as const;

const SPARKLES = [
  { left: "8%", top: "42%", delay: "0s", size: 4 },
  { left: "14%", top: "58%", delay: "0.15s", size: 3 },
  { left: "20%", top: "38%", delay: "0.3s", size: 5 },
  { left: "26%", top: "62%", delay: "0.08s", size: 3 },
  { left: "32%", top: "48%", delay: "0.22s", size: 4 },
  { left: "38%", top: "55%", delay: "0.4s", size: 3 },
  { left: "44%", top: "40%", delay: "0.12s", size: 4 },
  { left: "50%", top: "60%", delay: "0.28s", size: 3 },
  { left: "56%", top: "45%", delay: "0.05s", size: 5 },
  { left: "62%", top: "52%", delay: "0.35s", size: 3 },
] as const;

export function ChristmasHolidayPopup() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [active, setActive] = useState(false);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const bodyOverflowRef = useRef<string | null>(null);
  const sequenceStartedRef = useRef(false);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const restoreBodyScroll = useCallback(() => {
    if (bodyOverflowRef.current !== null) {
      document.body.style.overflow = bodyOverflowRef.current;
      bodyOverflowRef.current = null;
    }
  }, []);

  const lockBodyScroll = useCallback(() => {
    if (bodyOverflowRef.current === null) {
      bodyOverflowRef.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
  }, []);

  const dismiss = useCallback(() => {
    markExperienceSeen();
    clearTimers();
    restoreBodyScroll();
    if (previouslyFocusedRef.current) {
      previouslyFocusedRef.current.focus();
      previouslyFocusedRef.current = null;
    }
    setPhase("dismissed");
  }, [clearTimers, restoreBodyScroll]);

  const expireNow = useCallback(() => {
    clearTimers();
    restoreBodyScroll();
    setActive(false);
    setPhase("dismissed");
  }, [clearTimers, restoreBodyScroll]);

  // Runtime expiration — mirrors ChristmasLights reliability patterns.
  useEffect(() => {
    const sync = () => {
      if (!isHolidayExperienceActive()) {
        expireNow();
        return;
      }
      setActive(true);
    };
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
      const remaining = CHRISTMAS_HOLIDAY_HOURS_2026_END_MS - Date.now();
      if (remaining <= 0) {
        expireNow();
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
  }, [expireNow]);

  // Kick off experience once per session after mount + delay.
  useEffect(() => {
    if (!active) return;
    if (sequenceStartedRef.current) return;
    if (hasSeenExperience()) {
      sequenceStartedRef.current = true;
      return;
    }

    sequenceStartedRef.current = true;
    let cancelled = false;
    let deferElapsed = 0;
    let deferPollId: number | undefined;

    const startSequence = () => {
      if (cancelled || !isHolidayExperienceActive()) return;
      setPhase("waiting");

      const delayId = window.setTimeout(() => {
        if (cancelled || !isHolidayExperienceActive()) return;
        if (hasSeenExperience()) {
          setPhase("dismissed");
          return;
        }

        if (prefersReducedMotion()) {
          markExperienceSeen();
          previouslyFocusedRef.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
          lockBodyScroll();
          setPhase("visible");
          return;
        }

        setPhase("flying");

        const revealId = window.setTimeout(() => {
          if (cancelled || !isHolidayExperienceActive()) return;
          markExperienceSeen();
          previouslyFocusedRef.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
          lockBodyScroll();
          setPhase("revealing");
        }, REVEAL_AT_MS);
        timersRef.current.push(revealId);

        const doneId = window.setTimeout(() => {
          if (cancelled || !isHolidayExperienceActive()) return;
          setPhase((p) => (p === "revealing" || p === "flying" ? "visible" : p));
        }, FLYOVER_MS);
        timersRef.current.push(doneId);
      }, INITIAL_DELAY_MS);
      timersRef.current.push(delayId);
    };

    const tryStart = () => {
      if (cancelled) return;
      if (!isHolidayExperienceActive()) return;
      if (hasOtherOpenDialog()) {
        deferElapsed += DIALOG_DEFER_POLL_MS;
        if (deferElapsed >= DIALOG_DEFER_MAX_MS) {
          // Skip for this session rather than interrupt another dialog.
          markExperienceSeen();
          setPhase("dismissed");
          return;
        }
        deferPollId = window.setTimeout(tryStart, DIALOG_DEFER_POLL_MS);
        return;
      }
      startSequence();
    };

    // Defer start so setState never runs synchronously inside the effect body.
    deferPollId = window.setTimeout(tryStart, 0);

    return () => {
      cancelled = true;
      sequenceStartedRef.current = false;
      if (deferPollId !== undefined) window.clearTimeout(deferPollId);
      clearTimers();
    };
  }, [active, clearTimers, lockBodyScroll]);

  // Escape + focus trap while dialog is open.
  useEffect(() => {
    const dialogOpen = phase === "revealing" || phase === "visible";
    if (!dialogOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);

    // Focus the dialog (or first focusable) after paint.
    const focusId = window.setTimeout(() => {
      const closeBtn = dialogRef.current?.querySelector<HTMLElement>(
        "[data-christmas-close]",
      );
      (closeBtn ?? dialogRef.current)?.focus();
    }, 50);

    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(focusId);
    };
  }, [phase, dismiss]);

  // Cleanup scroll lock on unmount.
  useEffect(() => {
    return () => {
      clearTimers();
      restoreBodyScroll();
    };
  }, [clearTimers, restoreBodyScroll]);

  if (!active || phase === "idle" || phase === "waiting" || phase === "dismissed") {
    return null;
  }

  const showSanta = phase === "flying" || phase === "revealing";
  const showDialog = phase === "revealing" || phase === "visible";
  const dialogReady = phase === "visible";

  return (
    <div className="christmas-holiday-2026 pointer-events-none fixed inset-0 z-[230] overflow-hidden">
      {/* Santa flyover layer */}
      {showSanta ? (
        <div
          className="christmas-holiday-2026-fly pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <div className="christmas-holiday-2026-sleigh-wrap">
            <div className="christmas-holiday-2026-sleigh-bob">
              {SPARKLES.map((s, i) => (
                <span
                  key={i}
                  className="christmas-holiday-2026-sparkle"
                  style={
                    {
                      left: s.left,
                      top: s.top,
                      width: s.size,
                      height: s.size,
                      animationDelay: s.delay,
                    } as CSSProperties
                  }
                />
              ))}
              <Image
                src="/images/christmas/santa-sleigh.svg"
                alt=""
                width={480}
                height={148}
                priority
                unoptimized
                className="christmas-holiday-2026-sleigh-img h-auto w-[min(72vw,480px)] max-w-none select-none sm:w-[min(55vw,460px)]"
                draggable={false}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Holiday hours dialog */}
      {showDialog ? (
        <div
          className={`pointer-events-auto absolute inset-0 flex items-center justify-center p-4 sm:p-6 ${
            dialogReady
              ? "christmas-holiday-2026-dialog-layer"
              : "christmas-holiday-2026-dialog-layer christmas-holiday-2026-dialog-layer--entering"
          }`}
        >
          <button
            type="button"
            aria-label="Close holiday hours"
            className="christmas-holiday-2026-backdrop absolute inset-0 bg-[#0e1a0f]/50 backdrop-blur-[1px]"
            onClick={dismiss}
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="christmas-holiday-2026-modal relative z-[1] mx-auto flex max-h-[min(92dvh,40rem)] w-full max-w-[min(100%,32.5rem)] flex-col overflow-hidden rounded-2xl border border-[#c9a227]/45 bg-[#faf7f2] shadow-[0_24px_80px_rgba(14,26,15,0.28)] outline-none"
            style={{
              paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
            }}
          >
            {/* Decorative top border */}
            <div
              className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#1a5c2a] via-[#c62828] to-[#c9a227]"
              aria-hidden
            />

            <div className="relative overflow-y-auto overscroll-contain px-5 pb-5 pt-4 sm:px-8 sm:pb-7 sm:pt-5">
              <button
                type="button"
                data-christmas-close
                aria-label="Close"
                onClick={dismiss}
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-[#1a5c2a] transition hover:bg-[#1a5c2a]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a5c2a] sm:right-4 sm:top-4"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M4 4l10 10M14 4L4 14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>

              {/* Subtle holly corner accents */}
              <div
                className="pointer-events-none absolute left-3 top-3 opacity-70 sm:left-4 sm:top-4"
                aria-hidden
              >
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <ellipse
                    cx="10"
                    cy="14"
                    rx="7"
                    ry="4"
                    fill="#1a5c2a"
                    transform="rotate(-35 10 14)"
                  />
                  <ellipse
                    cx="18"
                    cy="14"
                    rx="7"
                    ry="4"
                    fill="#2d7a3a"
                    transform="rotate(35 18 14)"
                  />
                  <circle cx="14" cy="16" r="3" fill="#c62828" />
                  <circle cx="11" cy="19" r="2.2" fill="#b71c1c" />
                  <circle cx="17" cy="19" r="2.2" fill="#b71c1c" />
                </svg>
              </div>

              <div className="mx-auto mt-2 flex max-w-[11rem] justify-center sm:mt-1">
                <Image
                  src={siteContent.branding.logoUrl}
                  alt=""
                  width={160}
                  height={64}
                  className="h-12 w-auto object-contain sm:h-14"
                  draggable={false}
                />
              </div>

              <p className="mt-4 text-center text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-[#c62828] sm:text-xs">
                From our family to yours
              </p>

              <h2
                id={titleId}
                className="font-display mt-2 text-center text-[1.75rem] font-black leading-tight text-[#1a5c2a] sm:text-[2rem]"
              >
                Merry Christmas!
              </h2>

              <h3 className="font-display mt-3 text-center text-base font-bold uppercase tracking-[0.08em] text-[#0e1a0f] sm:text-lg">
                Holiday Store Hours
              </h3>

              <div
                className="mx-auto mt-2 h-px w-16 bg-gradient-to-r from-transparent via-[#c9a227] to-transparent"
                aria-hidden
              />

              <ul className="mt-5 space-y-0 divide-y divide-[#1a5c2a]/10 border-y border-[#1a5c2a]/10">
                {SCHEDULE.map((row) => (
                  <li
                    key={row.date}
                    className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-0.5 py-2.5 sm:gap-x-6 sm:py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[0.9375rem] font-semibold text-[#0e1a0f] sm:text-base">
                        {row.date}
                      </p>
                      {row.detail ? (
                        <p className="text-sm text-[#6b6b6b]">{row.detail}</p>
                      ) : null}
                    </div>
                    <p
                      className={`shrink-0 text-right text-[0.9375rem] font-bold sm:text-base ${
                        row.closed
                          ? "text-[#c62828]"
                          : "text-[#1a5c2a]"
                      }`}
                    >
                      {row.status}
                    </p>
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-center text-[0.9375rem] leading-relaxed text-[#4a4a4a] sm:text-base">
                Wishing you and your family a very Merry Christmas
                and a happy holiday season!
              </p>

              <p className="font-hand mt-3 text-center text-xl text-[#1a5c2a] sm:text-2xl">
                The Exit 18 Equipment Family
              </p>

              <div className="mt-6 flex justify-center sm:mt-7">
                <button
                  type="button"
                  onClick={dismiss}
                  className="inline-flex min-h-11 w-full max-w-xs items-center justify-center rounded-full border-2 border-[#1a5c2a] bg-[#1a5c2a] px-6 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition duration-200 hover:border-[#2d7a3a] hover:bg-[#2d7a3a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a5c2a] sm:w-auto"
                >
                  Continue to Website
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
