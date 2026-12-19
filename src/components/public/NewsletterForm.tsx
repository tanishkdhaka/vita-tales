'use client';

import { useState } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';
import { ShieldCheck, Mail, Check, Loader2 } from 'lucide-react';
import { sound } from '@/lib/sounds';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [unsubscribeToken, setUnsubscribeToken] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (!consent) {
      toast.error('Please agree to the Privacy Policy before subscribing');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), consent: true }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not complete subscription');
        return;
      }

      sound.playCelebration();
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#c5a059', '#1b3323', '#7e1e2d'],
      });

      setUnsubscribeToken(data.unsubscribeToken || null);
      setStatusMessage(
        data.alreadySubscribed
          ? 'This address is already active in The Reading Circle.'
          : 'Your consent and email have been securely recorded in our subscriber archive.'
      );
      setIsSubscribed(true);
      toast.success('Welcome to The Reading Circle!', {
        description: 'You will receive newly published biographical portraits directly.',
      });
    } catch {
      toast.error('Network error while subscribing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubscribed) {
    return (
      <div className="rounded-2xl border border-brass-500/40 bg-surface p-6 text-center space-y-2.5">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          <Check className="h-5 w-5" />
        </div>
        <h4 className="font-serif text-lg font-bold text-text-primary">
          You are enrolled in The Reading Circle.
        </h4>
        <p className="text-xs text-text-secondary">
          {statusMessage} (<span className="font-semibold">{email}</span>)
        </p>
        {unsubscribeToken && (
          <p className="pt-1 text-[11px] text-text-muted">
            Changed your mind?{' '}
            <Link
              href={`/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`}
              className="underline hover:text-text-primary transition-colors"
            >
              Erase &amp; unsubscribe in one click
            </Link>
            .
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          required
          disabled={isSubmitting}
          aria-label="Email address for Reading Circle newsletter"
          className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brass-500 flex-1 font-sans shadow-2xs disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-brass-400 hover:bg-brass-300 text-stone-950 px-6 py-3 text-sm font-bold shadow-md active:scale-98 transition-all shrink-0 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin text-stone-900" />
          ) : (
            <Mail className="h-4 w-4 text-stone-900" />
          )}
          <span>{isSubmitting ? 'Enrolling...' : 'Join the Reading Circle'}</span>
        </button>
      </div>

      <label className="flex items-start gap-2.5 text-[11px] sm:text-xs text-white/85 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
          className="mt-0.5 h-3.5 w-3.5 rounded border-white/40 bg-white/10 text-brass-400 focus:ring-brass-400"
        />
        <span className="leading-snug">
          I consent to receiving occasional biographical updates and agree to the{' '}
          <Link href="/privacy" className="underline text-brass-200 hover:text-white">
            Privacy Policy
          </Link>
          . No spam, and you can delete your email anytime.
        </span>
      </label>

      <div className="flex items-center gap-2 text-[11px] text-white/75">
        <ShieldCheck className="h-3.5 w-3.5 text-brass-300 shrink-0" />
        <span>Zero ad trackers. Stored strictly on our first-party server.</span>
      </div>
    </form>
  );
}
