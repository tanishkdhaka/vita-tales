import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Use — Editorial Standards & Content Guidelines',
  description:
    'Terms governing reading, citing, and fair use of biographical stories published on Vita Tales.',
};

export default function TermsOfUsePage() {
  return (
    <article className="py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-reading px-4 sm:px-6 space-y-10">
        <header className="border-b border-border pb-8">
          <span className="text-xs uppercase tracking-widest text-brand-700 dark:text-brass-400 font-sans font-bold">
            Publication Guidelines
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-black tracking-tight text-text-primary leading-tight">
            Terms of Use
          </h1>
          <p className="mt-3 text-sm text-text-secondary">
            Effective Date: October 2026
          </p>
        </header>

        <div className="article-content space-y-6">
          <p>
            By accessing <strong>Vita Tales</strong>, you agree to the following straightforward terms governing the use of our biographical archive.
          </p>

          <h2>1. Editorial Content &amp; Attribution</h2>
          <p>
            All long-form profiles, essays, curated summaries, and visual arrangements published on Vita Tales are intended for informational and educational reading. Short excerpts or clipped quotes may be shared with proper attribution linking back to the original biography page.
          </p>

          <h2>2. Accuracy &amp; Corrections</h2>
          <p>
            We strive to verify biographical facts, dates, and historical context from credible sources. Because human histories evolve and archival records may contain nuances, if you notice a factual discrepancy or have a clarification, please let us know via our{' '}
            <Link href="/contact">Contact page</Link>.
          </p>

          <h2>3. Acceptable Use</h2>
          <p>
            Automated scraping, denial-of-service attempts, credential brute-forcing, or probing of administrative endpoints is strictly prohibited.
          </p>

          <h2>4. External References</h2>
          <p>
            Certain biographies reference external primary sources or publications. Vita Tales is not responsible for the availability or privacy practices of external third-party websites.
          </p>
        </div>

        <div className="border-t border-border pt-8 flex items-center justify-between text-sm">
          <Link
            href="/privacy"
            className="font-semibold text-text-secondary hover:text-text-primary hover:underline"
          >
            ← Privacy Policy
          </Link>
          <Link
            href="/"
            className="font-semibold text-brand-800 dark:text-brass-400 hover:underline"
          >
            Explore Biographies →
          </Link>
        </div>
      </div>
    </article>
  );
}
