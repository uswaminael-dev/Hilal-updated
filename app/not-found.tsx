import Link from "next/link";
import { MoonPhaseIcon } from "@/components/moon/MoonPhaseIcon";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center">
      {/* phase={null} deliberately: this page is statically prerendered
          at build time, so a "live" moon phase would freeze at
          whatever it was on build day rather than staying accurate.
          MoonPhaseIcon renders a plain outline crescent-free circle
          when phase is null, which reads fine as pure decoration. */}
      <MoonPhaseIcon phase={null} size={56} className="mb-6 opacity-80" />
      <h1 className="text-2xl font-semibold text-text-primary mb-2">Page not found</h1>
      <p className="text-sm text-text-muted mb-8 max-w-sm">
        This date doesn&apos;t exist on the calendar. Let&apos;s get you back.
      </p>
      <Link
        href="/"
        className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-on-accent hover:opacity-90 transition-opacity"
      >
        Back to calendar
      </Link>
    </main>
  );
}
