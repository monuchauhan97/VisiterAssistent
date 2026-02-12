'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/guide', label: 'Owner Guide' },
  { href: '/dashboard/demo-mode', label: 'Demo Mode' },
  { href: '/dashboard/buildings', label: 'Buildings' },
  { href: '/dashboard/floors', label: 'Floors' },
  { href: '/dashboard/blueprints', label: 'Blueprints' },
  { href: '/dashboard/visitor-cards', label: 'Visitor Cards' },
  { href: '/dashboard/visit-history', label: 'Visit History' },
] as const;

export function OwnerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="border-b border-gray-200 bg-white lg:w-64 lg:border-b-0 lg:border-r">
        <nav className="flex flex-row flex-wrap gap-1 p-4 lg:flex-col lg:gap-0 lg:p-4">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-2 text-sm font-medium ${
                  isActive
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 rounded-md px-3 py-2 text-left text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 lg:mt-auto"
          >
            Logout
          </button>
        </nav>
      </aside>
      <main className="flex-1 bg-gray-50">{children}</main>
    </div>
  );
}
