import type { Metadata } from 'next';
import Link from 'next/link';
import { cacheLife, cacheTag } from 'next/cache';
import { getArticleSummariesByTag } from '@/lib/db/queries';
import ArticleCard from '@/components/public/ArticleCard';
import Breadcrumbs from '@/components/public/Breadcrumbs';

type TagPageProps = {
  params: Promise<{ tag: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { tag: rawTag } = await params;
  const decoded = decodeURIComponent(rawTag);

  return {
    title: `#${decoded} — Biographical Stories`,
    description: `Explore deeply researched biographies tagged under #${decoded} on Vita Tales.`,
  };
}

export default async function TagArchivePage({ params }: TagPageProps) {
  'use cache';
  cacheTag('articles');
  cacheLife('hours');

  const { tag: rawTag } = await params;
  const decoded = decodeURIComponent(rawTag);
  const articles = await getArticleSummariesByTag(decoded);

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Topics' },
    { label: `#${decoded}` },
  ];

  return (
    <div className="py-8 sm:py-12 lg:py-16">
      <div className="mx-auto max-w-wide px-4 sm:px-6 lg:px-8 space-y-12">
        <Breadcrumbs items={breadcrumbs} variant="light" />

        <header className="border-b border-border pb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-brand-700 dark:text-brass-400 font-sans font-bold">
              Topic Archive
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-black tracking-tight text-text-primary">
              #{decoded}
            </h1>
          </div>
          <p className="text-sm text-text-secondary sm:text-right">
            {articles.length} {articles.length === 1 ? 'biography' : 'biographies'} tagged
          </p>
        </header>

        {articles.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center bg-surface-alt/40">
            <h2 className="font-serif text-2xl font-bold text-text-primary">
              No Stories Found for “#{decoded}”
            </h2>
            <p className="mt-2 text-sm text-text-secondary">
              Explore all biographies across our archive.
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-900"
              >
                Back to Archive
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
