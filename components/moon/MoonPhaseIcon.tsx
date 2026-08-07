import type { MoonPhaseInfo } from "@/lib/calendar/moonPhase";

interface MoonPhaseIconProps {
  /**
   * Pass a resolved MoonPhaseInfo (e.g. from the useMoonPhase hook)
   * or `null` while it's still resolving on the client. Deliberately
   * NOT computed internally from `new Date()` — doing that here
   * previously caused a hydration mismatch, since the server and the
   * client resolve `new Date()` a few milliseconds apart, which is
   * enough to shift the computed illumination fraction and therefore
   * the rendered SVG path.
   */
  phase: MoonPhaseInfo | null;
  size?: number;
  className?: string;
}

/**
 * Draws the moon's illuminated fraction as two overlapping arcs (a
 * classic terminator-curve technique) rather than swapping between a
 * fixed set of phase images — so the icon is accurate for any phase,
 * not just the 8 named ones. Renders a plain outline circle while
 * `phase` is null (pre-hydration/loading) rather than guessing.
 */
export function MoonPhaseIcon({ phase, size = 24, className }: MoonPhaseIconProps) {
  const r = 10;
  const cx = 12;
  const cy = 12;

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Current moon phase"
    >
      <circle cx={cx} cy={cy} r={r} fill="var(--color-border-strong)" />
      {phase && (
        <path
          d={buildTerminatorPath(cx, cy, r, phase)}
          fill="var(--color-accent)"
        />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="var(--color-border-strong)"
        strokeWidth="0.75"
      />
    </svg>
  );
}

function buildTerminatorPath(cx: number, cy: number, r: number, phase: MoonPhaseInfo): string {
  // Terminator ellipse rx goes from r (full) to 0 (new) to r (full again),
  // mirrored depending on waxing/waning to sweep the shadow the right way.
  const terminatorRx = Math.abs(1 - phase.illumination * 2) * r;
  const sweepFlag = phase.isWaxing ? 1 : 0;

  return `
    M ${cx} ${cy - r}
    A ${r} ${r} 0 1 1 ${cx} ${cy + r}
    A ${terminatorRx} ${r} 0 0 ${sweepFlag} ${cx} ${cy - r}
    Z
  `;
}
