import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, BookOpen, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact & Editorial Desk — Vita Tales',
  description:
    'Get in touch with the Vita Tales editorial team for biographical corrections, source suggestions, or data protection inquiries.',
};

export default function ContactPage() {
  return (
    <article className="py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-reading px-4 sm:px-6 space-y-10">
        <header className="border-b border-border pb-8">
          <span className="text-xs uppercase tracking-widest text-brand-700 dark:text-brass-400 font-sans font-bold">
            Editorial Correspondence
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-black tracking-tight text-text-primary leading-tight">
            Contact Vita Tales
          </h1>
          <p className="mt-4 font-serif text-lg text-text-secondary italic leading-relaxed">
            Corrections, subject suggestions, archival tips, and privacy inquiries.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border bg-surface-alt/40 p-6 space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-800 text-brass-300">
              <BookOpen className="h-5 w-5" />
            </span>
            <h2 className="font-serif text-xl font-bold text-text-primary">
              Editorial &amp; Corrections
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Spot a factual error, date typo, or want to suggest an extraordinary life story for research? Reach our editorial desk directly.
            </p>
            <p className="text-xs font-mono text-brass-700 dark:text-brass-300 pt-1">
              editorial@vitatales.com
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface-alt/40 p-6 space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-800 text-brass-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 className="font-serif text-xl font-bold text-text-primary">
              Privacy &amp; Data Requests
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              For GDPR/data deletion requests or copyright inquiries regarding archival media, contact our data protection officer.
            </p>
            <p className="text-xs font-mono text-brass-700 dark:text-brass-300 pt-1">
              privacy@vitatales.com
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <Mail className="h-5 w-5 text-brass-600 dark:text-brass-400 shrink-0 mt-0.5" />
            <div className="text-sm text-text-secondary">
              Want to unsubscribe from Reading Circle emails? Review our{' '}
              <Link href="/privacy" className="underline font-semibold text-text-primary">
                Privacy Policy
              </Link>{' '}
              or use the 1-click link in your confirmation notice.
            </div>
          </div>
          <Link
            href="/"
            className="shrink-0 rounded-xl bg-brand-800 dark:bg-brass-400 px-4 py-2 text-xs font-semibold text-white dark:text-stone-950 hover:bg-brand-900 transition-colors text-center"
          >
            Back to Archive
          </Link>
        </div>
      </div>
    </article>
  );
}
