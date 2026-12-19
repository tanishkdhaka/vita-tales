import type { Metadata } from 'next';
import Link from 'next/link';
import { eq } from 'drizzle-orm';
import { connection } from 'next/server';
import { db } from '@/lib/db';
import { subscribers } from '@/lib/db/schema';
import { CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Unsubscribe | Vita Tales',
  robots: { index: false, follow: false },
};

interface UnsubscribePageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function UnsubscribePage({ searchParams }: UnsubscribePageProps) {
  await connection();
  const { token } = await searchParams;
  const cleanToken = (token || '').trim();

  let status: 'erased' | 'not_found' | 'missing' = 'missing';

  if (cleanToken && cleanToken.length >= 16) {
    const deleted = await db
      .delete(subscribers)
      .where(eq(subscribers.unsubscribeToken, cleanToken))
      .returning({ id: subscribers.id });

    status = deleted.length > 0 ? 'erased' : 'not_found';
  }

  return (
    <div className="py-16 sm:py-24 px-4">
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 sm:p-10 text-center space-y-5 shadow-xs">
        {status === 'erased' ? (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-text-primary">
              Unsubscribed &amp; Erased
            </h1>
            <p className="text-sm text-text-secondary leading-relaxed">
              Your email address has been permanently deleted from The Reading Circle database. You will receive no further dispatches.
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-text-primary">
              {status === 'not_found' ? 'Already Unsubscribed' : 'Invalid Unsubscribe Link'}
            </h1>
            <p className="text-sm text-text-secondary leading-relaxed">
              {status === 'not_found'
                ? 'This subscription link has already been used or the email record is no longer present in our system.'
                : 'No valid unsubscribe token was provided. Please use the unsubscribe link from your confirmation notice or contact us.'}
            </p>
          </>
        )}

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-800 dark:bg-brass-400 px-5 py-2.5 text-sm font-semibold text-white dark:text-stone-950 hover:bg-brand-900 dark:hover:bg-brass-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Vita Tales</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
