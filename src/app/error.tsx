'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application route error:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 bg-surface">
      <div className="max-w-md w-full rounded-2xl border border-border bg-surface-alt/50 p-8 text-center space-y-5 shadow-xs">
        <span className="text-xs font-bold uppercase tracking-widest text-brass-700 dark:text-brass-400">
          Temporary Interrupt
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-text-primary">
          Unable to load this page
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed">
          An unexpected error occurred while assembling this biographical record. No data was lost.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-brand-800 dark:bg-brass-400 px-5 py-2.5 text-sm font-semibold text-white dark:text-stone-950 hover:bg-brand-900 transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text-primary hover:bg-surface-alt transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
