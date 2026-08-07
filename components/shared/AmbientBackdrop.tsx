"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMoonPhase } from "@/hooks/useMoonPhase";

/**
 * AmbientBackdrop — the app's signature element.
 *
 * Rather than confining the moon phase to a small widget, the whole
 * interface's atmosphere breathes with it: near the new moon the
 * backdrop is almost still and nearly black/cream; as the moon
 * waxes toward full, the aurora gradient (teal -> violet -> gold)
 * grows brighter and drifts more visibly. This ties the Hijri
 * (lunar) calendar directly into how the app *feels*, not just
 * what it displays.
 *
 * Purely decorative (aria-hidden) and sits behind all content at
 * a low, constant opacity budget so text always stays legible.
 */
export function AmbientBackdrop() {
  const phase = useMoonPhase();
  const prefersReducedMotion = useReducedMotion();

  // Map illumination (0..1) to a gentle intensity band. Even at
  // new moon we keep a faint presence so the backdrop never looks
  // "broken" — just quieter. Before the real phase resolves
  // client-side (see useMoonPhase), fall back to a fixed midpoint so
  // the server-rendered and first-client-rendered markup match
  // exactly; the real value fades in a moment later.
  const illumination = phase?.illumination ?? 0.5;
  const intensity = 0.18 + illumination * 0.34; // 0.18 .. 0.52
  const driftDuration = prefersReducedMotion ? 0 : 40 - illumination * 12; // faster drift near full moon

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        className="absolute -inset-[20%]"
        style={{
          background: `conic-gradient(from 180deg at 50% 50%, var(--aurora-a), var(--aurora-b), var(--aurora-c), var(--aurora-a))`,
          filter: "blur(120px) saturate(130%)",
          opacity: intensity,
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : { rotate: 360 }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: driftDuration, repeat: Infinity, ease: "linear" }
        }
      />
      {/* Soft vignette so edges settle back into the base background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 40%, transparent 0%, var(--color-background) 78%)",
        }}
      />
    </div>
  );
}
