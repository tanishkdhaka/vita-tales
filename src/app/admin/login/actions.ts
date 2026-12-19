'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { adminUsers } from '@/lib/db/schema';
import {
  verifyPassword,
  createSession,
  signSessionToken,
  getSessionCookieOptions,
} from '@/lib/auth';

export type LoginState = {
  error?: string;
  success?: boolean;
};

// In-memory rate limiting tracker with periodic cleanup to bound memory growth
interface RateLimitRecord {
  count: number;
  lockedUntil: number;
  lastAttempt: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();
const MAX_FAILED_ATTEMPTS_PER_KEY = 5;
const MAX_FAILED_ATTEMPTS_PER_ACCOUNT = 10;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const MAX_MAP_SIZE = 2000;

function pruneRateLimitMap(now: number): void {
  if (rateLimitMap.size < MAX_MAP_SIZE) return;
  for (const [k, rec] of rateLimitMap.entries()) {
    if (rec.lockedUntil <= now && now - rec.lastAttempt > LOCKOUT_DURATION_MS) {
      rateLimitMap.delete(k);
    }
  }
}

function checkRateLimit(key: string, maxAttempts: number): { allowed: boolean; waitMinutes?: number } {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record) {
    return { allowed: true };
  }

  if (record.lockedUntil > now) {
    const waitMinutes = Math.ceil((record.lockedUntil - now) / 60000);
    return { allowed: false, waitMinutes };
  }

  if (record.lockedUntil <= now && record.count >= maxAttempts) {
    rateLimitMap.delete(key);
    return { allowed: true };
  }

  return { allowed: true };
}

function recordFailedAttempt(key: string, maxAttempts: number): void {
  const now = Date.now();
  pruneRateLimitMap(now);
  const record = rateLimitMap.get(key) || { count: 0, lockedUntil: 0, lastAttempt: now };
  record.count += 1;
  record.lastAttempt = now;

  if (record.count >= maxAttempts) {
    record.lockedUntil = now + LOCKOUT_DURATION_MS;
  }

  rateLimitMap.set(key, record);
}

function clearRateLimit(key: string): void {
  rateLimitMap.delete(key);
}

export async function loginAction(
  prevState: LoginState | FormData | null | undefined,
  formDataPayload?: FormData
): Promise<LoginState> {
  const formData =
    formDataPayload instanceof FormData
      ? formDataPayload
      : prevState instanceof FormData
      ? prevState
      : null;

  if (!formData) {
    return { error: 'Invalid submission data.' };
  }

  const username = (formData.get('username')?.toString() || '').trim();
  const password = formData.get('password')?.toString() || '';
  const redirectParam = formData.get('redirect')?.toString();

  if (!username || !password) {
    return { error: 'Please enter both username and password.' };
  }

  // Derive both per-(IP+username) and per-account keys so X-Forwarded-For spoofing cannot bypass account lockouts
  const headersList = await headers();
  const realIp = headersList.get('x-real-ip')?.trim();
  const forwardedIp = headersList.get('x-forwarded-for')?.split(',')[0]?.trim();
  const clientIp = realIp || forwardedIp || 'local';
  const ipUserKey = `ip:${clientIp}:${username.toLowerCase()}`;
  const accountKey = `acct:${username.toLowerCase()}`;

  const ipCheck = checkRateLimit(ipUserKey, MAX_FAILED_ATTEMPTS_PER_KEY);
  const acctCheck = checkRateLimit(accountKey, MAX_FAILED_ATTEMPTS_PER_ACCOUNT);
  if (!ipCheck.allowed || !acctCheck.allowed) {
    const waitMinutes = Math.max(ipCheck.waitMinutes || 0, acctCheck.waitMinutes || 0, 1);
    return {
      error: `Too many failed login attempts. Please try again in ${waitMinutes} minute(s).`,
    };
  }

  // Look up user in database
  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.username, username))
    .limit(1);

  if (!user) {
    recordFailedAttempt(ipUserKey, MAX_FAILED_ATTEMPTS_PER_KEY);
    recordFailedAttempt(accountKey, MAX_FAILED_ATTEMPTS_PER_ACCOUNT);
    return { error: 'Invalid username or password.' };
  }

  // Verify bcrypt password hash
  const isMatch = await verifyPassword(password, user.passwordHash);
  if (!isMatch) {
    recordFailedAttempt(ipUserKey, MAX_FAILED_ATTEMPTS_PER_KEY);
    recordFailedAttempt(accountKey, MAX_FAILED_ATTEMPTS_PER_ACCOUNT);
    return { error: 'Invalid username or password.' };
  }

  // Successful authentication - reset rate limits
  clearRateLimit(ipUserKey);
  clearRateLimit(accountKey);

  // Create session and set signed HTTP-only cookie
  const rawToken = await createSession(user.id);
  const signedCookie = signSessionToken(rawToken);
  const isHttps =
    headersList.get('x-forwarded-proto') === 'https' ||
    (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https://');
  const cookieOptions = getSessionCookieOptions(isHttps);

  const cookieStore = await cookies();
  cookieStore.set(cookieOptions.name, signedCookie, cookieOptions);

  // Safe local admin redirect (block protocol-relative, external URLs, or backslashes)
  const isSafeAdminRedirect =
    redirectParam &&
    redirectParam.startsWith('/admin') &&
    !redirectParam.startsWith('/admin/login') &&
    !redirectParam.includes('\\') &&
    !redirectParam.startsWith('//');

  redirect(isSafeAdminRedirect ? redirectParam : '/admin/articles');
}
