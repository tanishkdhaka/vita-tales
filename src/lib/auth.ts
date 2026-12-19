import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { v4 as uuidv4 } from 'uuid';
import { eq, and, gt, lte, ne, sql } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { db } from './db';
import { adminUsers, sessions } from './db/schema';

import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS } from './constants';

export { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS };

declare global {
  var _vitaFallbackSessionSecret: string | undefined;
}

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (
    envSecret &&
    envSecret.length >= 16 &&
    envSecret !== 'your-random-session-secret-here' &&
    envSecret !== 'dev-session-secret-change-in-production'
  ) {
    return envSecret;
  }

  if (!globalThis._vitaFallbackSessionSecret) {
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[security] WARNING: SESSION_SECRET is missing or uses an insecure placeholder. Generated an ephemeral runtime signing key.'
      );
      globalThis._vitaFallbackSessionSecret = crypto.randomBytes(32).toString('hex');
    } else {
      // Stable dev secret for hot-reloading during local development
      globalThis._vitaFallbackSessionSecret = 'vita-tales-local-dev-signing-key-only';
    }
  }

  return globalThis._vitaFallbackSessionSecret;
}

export function getSessionCookieOptions(isSecure?: boolean) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    secure: isSecure ?? process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export const SESSION_COOKIE_OPTIONS = getSessionCookieOptions();

/**
 * Signs a raw session UUID with HMAC-SHA256 using SESSION_SECRET.
 */
export function signSessionToken(token: string): string {
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(token)
    .digest('base64url');
  return `${token}.${sig}`;
}

/**
 * Verifies the HMAC-SHA256 signature on a session cookie value and returns
 * the raw UUID session token if valid, or null otherwise.
 */
export function verifySessionSignature(cookieValue: string | undefined): string | null {
  if (!cookieValue || typeof cookieValue !== 'string') {
    return null;
  }

  const dotIndex = cookieValue.indexOf('.');
  if (dotIndex <= 0) {
    return null;
  }

  const token = cookieValue.slice(0, dotIndex);
  const providedSig = cookieValue.slice(dotIndex + 1);

  if (!token || !providedSig) {
    return null;
  }

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(token)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');

  if (providedBuf.length !== expectedBuf.length) {
    return null;
  }

  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  return token;
}

/**
 * Hashes a plaintext password using bcrypt (cost factor 12).
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

/**
 * Verifies a plaintext password against a bcrypt hash.
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Creates a new session in the database for the given user ID.
 * Returns the raw session token ID.
 */
export async function createSession(userId: string): Promise<string> {
  const token = uuidv4();
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + SESSION_MAX_AGE_SECONDS * 1000
  ).toISOString();

  await db.insert(sessions).values({
    id: token,
    userId,
    expiresAt,
    createdAt: now.toISOString(),
  });

  return token;
}

/**
 * Validates a session token (accepts either a signed cookie value or raw UUID token).
 * Returns userId if valid, or null if invalid or expired.
 * Automatically deletes expired sessions.
 *
 * Uses database-level timestamp comparison to eliminate unstable Date evaluation during prerendering.
 */
export async function validateSession(tokenOrSigned: string): Promise<string | null> {
  if (!tokenOrSigned) return null;

  // Accept signed tokens (`uuid.hmac`) or raw UUID tokens (used directly by unit tests)
  let token = tokenOrSigned;
  if (tokenOrSigned.includes('.')) {
    const verified = verifySessionSignature(tokenOrSigned);
    if (!verified) return null;
    token = verified;
  }

  const [session] = await db
    .select({ userId: sessions.userId })
    .from(sessions)
    .where(
      and(
        eq(sessions.id, token),
        gt(sessions.expiresAt, sql`strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`)
      )
    )
    .limit(1);

  if (!session) {
    // If a session exists with this token but is expired, purge it from the database
    await db
      .delete(sessions)
      .where(
        and(
          eq(sessions.id, token),
          lte(sessions.expiresAt, sql`strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`)
        )
      );
    return null;
  }

  return session.userId;
}

/**
 * Reads the request session cookie, strictly enforces HMAC signature verification,
 * and validates the session against SQLite.
 */
export async function getAuthenticatedAdmin(): Promise<{
  userId: string;
  username: string;
  sessionToken: string;
} | null> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawCookie) return null;

  const verifiedToken = verifySessionSignature(rawCookie);
  if (!verifiedToken) return null;

  const userId = await validateSession(verifiedToken);
  if (!userId) return null;

  const [user] = await db
    .select({ id: adminUsers.id, username: adminUsers.username })
    .from(adminUsers)
    .where(eq(adminUsers.id, userId))
    .limit(1);

  if (!user) return null;

  return {
    userId: user.id,
    username: user.username,
    sessionToken: verifiedToken,
  };
}

/**
 * Deletes a session token from the database (logout).
 */
export async function deleteSession(tokenOrSigned: string): Promise<void> {
  if (!tokenOrSigned) return;
  const rawToken = tokenOrSigned.includes('.')
    ? verifySessionSignature(tokenOrSigned) || tokenOrSigned.split('.')[0]
    : tokenOrSigned;
  await db.delete(sessions).where(eq(sessions.id, rawToken));
}

/**
 * Revokes all sessions for a user (optionally keeping the current session).
 */
export async function revokeOtherSessions(
  userId: string,
  keepToken?: string
): Promise<void> {
  if (keepToken) {
    await db
      .delete(sessions)
      .where(and(eq(sessions.userId, userId), ne(sessions.id, keepToken)));
  } else {
    await db.delete(sessions).where(eq(sessions.userId, userId));
  }
}

/**
 * Updates an admin user's password and revokes other active sessions.
 */
export async function updateAdminPassword(
  userId: string,
  newPassword: string,
  keepSessionToken?: string
): Promise<void> {
  const passwordHash = await hashPassword(newPassword);
  await db
    .update(adminUsers)
    .set({ passwordHash })
    .where(eq(adminUsers.id, userId));
  await revokeOtherSessions(userId, keepSessionToken);
}
