"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center">
      <AlertTriangle size={40} className="mb-6 text-rose opacity-80" />
      <h1 className="text-2xl font-semibold text-text-primary mb-2">Something went wrong</h1>
      <p className="text-sm text-text-muted mb-8 max-w-sm">
        The calendar hit an unexpected error. Your events and habits are safe — they&apos;re
        stored locally and this doesn&apos;t affect them.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-on-accent hover:opacity-90 transition-opacity"
      >
        Try again
      </button>
    </main>
  );
}
