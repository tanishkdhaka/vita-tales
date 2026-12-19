import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — Data Protection & Reader Privacy',
  description:
    'How Vita Tales handles reader preferences, local storage, optional newsletter emails, and security logs with strict data minimization.',
};

export default function PrivacyPolicyPage() {
  return (
    <article className="py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-reading px-4 sm:px-6 space-y-10">
        <header className="border-b border-border pb-8">
          <span className="text-xs uppercase tracking-widest text-brand-700 dark:text-brass-400 font-sans font-bold">
            Data Protection Policy
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-black tracking-tight text-text-primary leading-tight">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-text-secondary">
            Effective Date: October 2026 · Built around strict data minimization
          </p>
        </header>

        <div className="article-content space-y-6">
          <p>
            <strong>Vita Tales</strong> is an independent biographical publication designed so you can read freely without advertising trackers, behavioral profiling, or third-party data brokers.
          </p>

          <h2>1. Zero Third-Party Advertising or Tracking Cookies</h2>
          <p>
            We do not embed third-party ad networks, social media tracking pixels, or cross-site behavioral cookies when you browse our public stories.
          </p>

          <h2>2. Reader Preferences (Stored Locally on Your Device)</h2>
          <p>
            Interactive reader tools store your personal settings exclusively inside your browser&apos;s <code>localStorage</code> and are never transmitted to our server:
          </p>
          <ul>
            <li><strong>Reading Atmosphere &amp; Font Scale:</strong> Parchment, Sepia, or Dark Obsidian theme and text zoom preferences.</li>
            <li><strong>Saved Stories Archive:</strong> Bookmarks you add to your private Reading Archive.</li>
            <li><strong>Personal Notebook &amp; Sound FX:</strong> Clipped quotes and optional audio toggle state.</li>
          </ul>
          <p>
            You can clear all of these at any time using your browser settings or the &ldquo;Clear Archive&rdquo; control in the Reading Archive drawer.
          </p>

          <h2>3. Newsletter Subscriptions (&ldquo;The Reading Circle&rdquo;)</h2>
          <p>
            If you explicitly submit your email address and tick the consent checkbox to join The Reading Circle:
          </p>
          <ul>
            <li><strong>What we store:</strong> Your email address, consent timestamp, and a unique random unsubscribe token inside our first-party database.</li>
            <li><strong>Purpose:</strong> Solely to send notifications when new biographical essays or profiles are published.</li>
            <li><strong>Retention &amp; Right to Erasure:</strong> Clicking any 1-click unsubscribe link permanently deletes your email record from our subscriber table immediately.</li>
            <li><strong>No Sharing:</strong> We never sell, rent, or transfer subscriber emails to third parties.</li>
          </ul>

          <h2>4. Server Security &amp; Operational Logs</h2>
          <p>
            Like standard web servers, our reverse proxy temporarily processes technical request metadata (IP address, request path, timestamp, and user-agent) solely for DDoS mitigation, rate limiting, and TLS security. Authentication cookies (<code>admin_session</code>) are strictly restricted to editorial administrators and are never set for public readers.
          </p>

          <h2>5. Contact &amp; Data Requests</h2>
          <p>
            If you have questions about your data, corrections, or deletion requests, please reach out via our{' '}
            <Link href="/contact">Editorial &amp; Privacy Contact</Link> page.
          </p>
        </div>

        <div className="border-t border-border pt-8 flex items-center justify-between text-sm">
          <Link
            href="/"
            className="font-semibold text-brand-800 dark:text-brass-400 hover:underline"
          >
            ← Back to Home
          </Link>
          <Link
            href="/terms"
            className="font-semibold text-text-secondary hover:text-text-primary hover:underline"
          >
            Terms of Use →
          </Link>
        </div>
      </div>
    </article>
  );
}
