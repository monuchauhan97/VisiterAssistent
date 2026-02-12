'use client';

import { AuthGuard } from '@/components/AuthGuard';
import { OwnerShell } from '@/components/OwnerShell';

/**
 * Protected layout for dashboard and all owner pages.
 * Redirects unauthenticated users to /login.
 * Token expiration (401) is handled by API client → auth:logout → redirect.
 */
export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <OwnerShell>{children}</OwnerShell>
    </AuthGuard>
  );
}
