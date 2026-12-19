import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import LoginForm from './LoginForm';

interface LoginPageProps {
  searchParams: Promise<{
    redirect?: string;
  }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  await connection();
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect('/admin/articles');
  }

  const resolvedSearchParams = await searchParams;

  return <LoginForm redirectUrl={resolvedSearchParams?.redirect} />;
}

export default function AdminLoginPage(props: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-border bg-surface p-8 shadow-sm text-center text-text-muted text-sm">
          Loading login form...
        </div>
      }
    >
      <LoginContent {...props} />
    </Suspense>
  );
}
