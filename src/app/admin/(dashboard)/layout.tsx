import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import AdminShell from '@/components/admin/AdminShell';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  robots: {
    index: false,
    follow: false,
  },
};

async function AuthGate({ children }: { children: React.ReactNode }) {
  await connection();
  const admin = await getAuthenticatedAdmin();

  if (!admin) {
    redirect('/admin/login');
  }

  return <AdminShell>{children}</AdminShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface flex items-center justify-center p-8 text-text-muted font-sans text-sm">
          Loading editorial dashboard...
        </div>
      }
    >
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
