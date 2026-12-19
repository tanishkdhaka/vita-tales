import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { getAdminSecurityStats } from './actions';
import SettingsClient from './SettingsClient';

export const metadata = {
  title: 'Security & Settings | Admin Dashboard',
};

export default async function AdminSettingsPage() {
  await connection();
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  const stats = await getAdminSecurityStats(admin.userId);

  return (
    <SettingsClient
      username={admin.username}
      activeSessionCount={stats.activeSessionCount}
      subscribers={stats.subscribers}
    />
  );
}
