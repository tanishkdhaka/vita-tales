'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-stone-50 text-stone-900 p-6 font-sans">
        <div className="max-w-md w-full rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-4 shadow-sm">
          <h1 className="text-2xl font-serif font-bold">Vita Tales</h1>
          <p className="text-sm text-stone-600">
            A critical rendering error occurred. Please reload the page to restore your session.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-emerald-950 text-white px-5 py-2.5 text-sm font-semibold hover:bg-emerald-900 transition-colors cursor-pointer"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
