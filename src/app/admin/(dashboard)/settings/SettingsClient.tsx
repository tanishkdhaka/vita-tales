'use client';

import { useActionState, useTransition } from 'react';
import {
  changePasswordAction,
  revokeSessionsAction,
  removeSubscriberAction,
  type SettingsActionState,
} from './actions';

interface SubscriberItem {
  id: string;
  email: string;
  status: string;
  consentGivenAt: string;
  createdAt: string;
}

interface SettingsClientProps {
  username: string;
  activeSessionCount: number;
  subscribers: SubscriberItem[];
}

const initialState: SettingsActionState = {};

export default function SettingsClient({
  username,
  activeSessionCount,
  subscribers,
}: SettingsClientProps) {
  const [passwordState, passwordFormAction, isPasswordPending] = useActionState(
    changePasswordAction,
    initialState
  );
  const [isRevoking, startRevoke] = useTransition();
  const [isDeleting, startDelete] = useTransition();

  const handleRevokeOthers = () => {
    startRevoke(async () => {
      await revokeSessionsAction();
    });
  };

  const handleRemoveSubscriber = (id: string, email: string) => {
    if (!window.confirm(`Permanently erase "${email}" from the newsletter subscriber list?`)) {
      return;
    }
    startDelete(async () => {
      await removeSubscriberAction(id);
    });
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-border pb-4">
        <h1 className="font-sans text-2xl font-bold tracking-tight text-text-primary">
          Security &amp; Data Settings
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage administrator credentials, active sessions, and Reading Circle subscriber data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Password Rotation Card */}
        <div className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-5">
          <div>
            <h2 className="font-sans text-base font-bold text-text-primary">
              Administrator Password
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Signed in as <span className="font-mono font-semibold text-text-primary">{username}</span>. Minimum 10 characters; rotates bcrypt hash and revokes other sessions.
            </p>
          </div>

          {passwordState.error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              {passwordState.error}
            </div>
          )}

          {passwordState.success && passwordState.message && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              {passwordState.message}
            </div>
          )}

          <form action={passwordFormAction} className="space-y-4">
            <div>
              <label htmlFor="currentPassword" className="block text-xs font-semibold text-text-secondary mb-1">
                Current Password
              </label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                required
                disabled={isPasswordPending}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-xs font-semibold text-text-secondary mb-1">
                New Password (min. 10 characters)
              </label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                minLength={10}
                required
                disabled={isPasswordPending}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-semibold text-text-secondary mb-1">
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                minLength={10}
                required
                disabled={isPasswordPending}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={isPasswordPending}
              className="rounded-lg bg-brand-800 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-900 transition-colors disabled:opacity-60"
            >
              {isPasswordPending ? 'Updating Password...' : 'Update Admin Password'}
            </button>
          </form>
        </div>

        {/* Active Sessions & Security Card */}
        <div className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-5 h-fit">
          <div>
            <h2 className="font-sans text-base font-bold text-text-primary">
              Active Admin Sessions
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Sessions are stored in SQLite with HMAC-SHA256 signed HTTP-only cookies.
            </p>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-surface-alt/60 p-4">
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-text-muted block">
                Active Database Sessions
              </span>
              <span className="font-mono text-2xl font-bold text-text-primary">
                {activeSessionCount}
              </span>
            </div>

            <button
              type="button"
              onClick={handleRevokeOthers}
              disabled={isRevoking || activeSessionCount <= 1}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-text-primary hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors disabled:opacity-50"
            >
              {isRevoking ? 'Revoking...' : 'Sign Out Other Devices'}
            </button>
          </div>
        </div>
      </div>

      {/* Reading Circle Subscribers Table */}
      <div className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-sans text-base font-bold text-text-primary">
              Reading Circle Subscribers ({subscribers.length})
            </h2>
            <p className="text-xs text-text-secondary">
              Stored with explicit consent timestamps under first-party data minimization policy.
            </p>
          </div>
        </div>

        {subscribers.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-xs text-text-muted">
            No newsletter subscribers enrolled yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead className="bg-surface-alt text-xs uppercase text-text-secondary">
                <tr>
                  <th className="py-2.5 pl-4 pr-3 text-left font-semibold">Email</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Status</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Consent Given</th>
                  <th className="py-2.5 pl-3 pr-4 text-right font-semibold">Erasure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {subscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-surface-alt/50">
                    <td className="py-2.5 pl-4 pr-3 font-mono text-xs text-text-primary">
                      {sub.email}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                        {sub.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-text-secondary">
                      {new Date(sub.consentGivenAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-2.5 pl-3 pr-4 text-right">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleRemoveSubscriber(sub.id, sub.email)}
                        className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        Erase
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
