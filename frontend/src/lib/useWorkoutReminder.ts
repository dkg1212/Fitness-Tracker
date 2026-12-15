/**
 * useWorkoutReminder
 *
 * Two reminder types for an active workout:
 *
 * 1. DURATION REMINDER — fires at 60 min, 90 min, and 120 min.
 *    Delivers a Web Notification (if permission granted) and sets a flag
 *    so WorkoutEditor can show a persistent "wrap-up" banner.
 *
 * 2. IDLE REMINDER — fires 3 min after the last set was completed without
 *    a new set being started.  Delivers a subtle notification to log the
 *    next set.
 *
 * Web Notifications are requested lazily on first use so we don't ask for
 * permission before the user has done anything meaningful.
 *
 * Both reminders are cleared automatically when the workout is finished or
 * the hook unmounts.
 */
import { useCallback, useEffect, useRef, useState } from "react";

const DURATION_MILESTONES_MS = [60, 90, 120].map((m) => m * 60 * 1000);
const IDLE_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes of inactivity

/** Request notification permission lazily; returns the granted state. */
async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

function sendNotification(title: string, body: string) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const n = new Notification(title, {
      body,
      icon: "/favicon-32x32.png",
      badge: "/favicon-32x32.png",
      tag: "ironcore-workout",   // replaces previous notification — no spam
      renotify: true,
      silent: false,
    });
    // Auto-close after 8 s
    window.setTimeout(() => n.close(), 8000);
  } catch {
    /* notification failed — in-app UI handles it */
  }
}

function vibrate(pattern: number[]) {
  try { navigator.vibrate?.(pattern); } catch { /* ignore */ }
}

export interface ReminderState {
  /** True when the workout has been running ≥ 60 minutes without finishing. */
  showWrapUpBanner: boolean;
  /** Text shown in the wrap-up banner, e.g. "60 minutes in" */
  wrapUpMessage: string;
  /** Dismiss the banner manually (shows again at the next milestone). */
  dismissWrapUp: () => void;
  /** Call this whenever a set is completed so the idle timer resets. */
  onSetCompleted: () => void;
  /** Call this to request notification permission (triggered on first set completion). */
  requestPermission: () => void;
}

export function useWorkoutReminder(
  startedAtIso: string | null,
  isActive: boolean,
): ReminderState {
  const [showWrapUpBanner, setShowWrapUpBanner] = useState(false);
  const [wrapUpMessage, setWrapUpMessage] = useState("");

  // Track which milestones have already fired so they don't repeat.
  const firedMilestonesRef = useRef<Set<number>>(new Set());
  // Idle timer ref
  const idleTimerRef = useRef<number | undefined>(undefined);
  // Duration check interval
  const durationIntervalRef = useRef<number | undefined>(undefined);
  // Whether notification permission has been requested this session
  const permissionRequestedRef = useRef(false);

  const dismissWrapUp = useCallback(() => {
    setShowWrapUpBanner(false);
  }, []);

  const requestPermission = useCallback(async () => {
    if (permissionRequestedRef.current) return;
    permissionRequestedRef.current = true;
    await requestNotificationPermission();
  }, []);

  // ── Duration reminder ────────────────────────────────────────────────────
  useEffect(() => {
    if (!isActive || !startedAtIso) return;

    const startMs = new Date(startedAtIso).getTime();

    const check = () => {
      const elapsed = Date.now() - startMs;
      for (const ms of DURATION_MILESTONES_MS) {
        if (elapsed >= ms && !firedMilestonesRef.current.has(ms)) {
          firedMilestonesRef.current.add(ms);
          const mins = Math.round(ms / 60_000);
          const msg = `${mins} minutes in`;
          setWrapUpMessage(msg);
          setShowWrapUpBanner(true);
          vibrate([300, 100, 300]);
          sendNotification(
            "⏱️ Time to wrap up?",
            `Your workout has been going for ${mins} minutes. Don't forget to tap Finish!`,
          );
        }
      }
    };

    // Run immediately in case the user reopened the app after a while
    check();
    durationIntervalRef.current = window.setInterval(check, 30_000);

    return () => {
      window.clearInterval(durationIntervalRef.current);
    };
  }, [isActive, startedAtIso]);

  // ── Idle reminder ────────────────────────────────────────────────────────
  const onSetCompleted = useCallback(() => {
    window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      vibrate([100, 50, 100]);
      sendNotification(
        "💪 Next set?",
        "You completed a set 3 minutes ago. Ready for the next one, or done for today?",
      );
      // No in-app banner for idle — the notification is enough.
    }, IDLE_TIMEOUT_MS);
  }, []);

  // Cleanup on unmount (workout finished / navigated away)
  useEffect(() => {
    return () => {
      window.clearInterval(durationIntervalRef.current);
      window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  return { showWrapUpBanner, wrapUpMessage, dismissWrapUp, onSetCompleted, requestPermission };
}
