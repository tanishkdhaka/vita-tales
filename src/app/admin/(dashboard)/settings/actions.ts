'use server';

import { revalidatePath } from 'next/cache';
import { eq, count } from 'drizzle-orm';
import { db } from '@/lib/db';
import { adminUsers, subscribers, sessions } from '@/lib/db/schema';
import {
  getAuthenticatedAdmin,
  verifyPassword,
  updateAdminPassword,
  revokeOtherSessions,
} from '@/lib/auth';

export interface SettingsActionState {
  success?: boolean;
  error?: string;
  message?: string;
}

export async function changePasswordAction(
  _prevState: SettingsActionState,
  formData: FormData
): Promise<SettingsActionState> {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return { error: 'Unauthorized: Please sign in again.' };
    }

    const currentPassword = formData.get('currentPassword')?.toString() || '';
    const newPassword = formData.get('newPassword')?.toString() || '';
    const confirmPassword = formData.get('confirmPassword')?.toString() || '';

    if (!currentPassword || !newPassword || !confirmPassword) {
      return { error: 'All password fields are required.' };
    }

    if (newPassword.length < 10) {
      return { error: 'New password must be at least 10 characters long.' };
    }

    if (newPassword === 'changeme123') {
      return { error: 'Default weak password is not permitted.' };
    }

    if (newPassword !== confirmPassword) {
      return { error: 'New password and confirmation do not match.' };
    }

    const [user] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, admin.userId))
      .limit(1);

    if (!user) {
      return { error: 'Admin account not found.' };
    }

    const valid = await verifyPassword(currentPassword, user.passwordHash);
    if (!valid) {
      return { error: 'Current password is incorrect.' };
    }

    await updateAdminPassword(admin.userId, newPassword, admin.sessionToken);
    revalidatePath('/admin/settings');

    return {
      success: true,
      message: 'Password updated securely. All other active admin sessions have been signed out.',
    };
  } catch (err) {
    console.error('Password change error:', err);
    return { error: 'Failed to update password.' };
  }
}

export async function revokeSessionsAction(): Promise<SettingsActionState> {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return { error: 'Unauthorized' };
    }

    await revokeOtherSessions(admin.userId, admin.sessionToken);
    revalidatePath('/admin/settings');
    return {
      success: true,
      message: 'All other active sessions were revoked.',
    };
  } catch {
    return { error: 'Failed to revoke sessions.' };
  }
}

export async function removeSubscriberAction(subscriberId: string): Promise<SettingsActionState> {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return { error: 'Unauthorized' };
    }

    await db.delete(subscribers).where(eq(subscribers.id, subscriberId));
    revalidatePath('/admin/settings');
    return { success: true, message: 'Subscriber erased cleanly.' };
  } catch {
    return { error: 'Failed to delete subscriber.' };
  }
}

export async function getAdminSecurityStats(userId: string) {
  const [sessionCountRow] = await db
    .select({ value: count() })
    .from(sessions)
    .where(eq(sessions.userId, userId));

  const subscriberRows = await db
    .select({
      id: subscribers.id,
      email: subscribers.email,
      status: subscribers.status,
      consentGivenAt: subscribers.consentGivenAt,
      createdAt: subscribers.createdAt,
    })
    .from(subscribers)
    .all();

  return {
    activeSessionCount: sessionCountRow?.value || 0,
    subscribers: subscriberRows,
  };
}
