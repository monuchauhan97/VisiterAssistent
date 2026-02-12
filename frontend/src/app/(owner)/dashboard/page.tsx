'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts';
import { PageHeader } from '@/components/PageHeader';
import { SummaryCard } from '@/components/SummaryCard';
import { buildingsService } from '@/services/buildings.service';
import { syncService } from '@/services/sync.service';
import type { Building } from '@/types/building';
import type { VisitSession } from '@/types/visitHistory';

const LINKS = [
  { href: '/dashboard/buildings', label: 'Buildings' },
  { href: '/dashboard/floors', label: 'Floors' },
  { href: '/dashboard/blueprints', label: 'Blueprints' },
  { href: '/dashboard/visitor-cards', label: 'Visitor Cards' },
  { href: '/dashboard/visit-history', label: 'Visit History' },
];

function formatDate(value: string | undefined) {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleString();
  } catch {
    return '-';
  }
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [visitSessions, setVisitSessions] = useState<VisitSession[]>([]);
  const [activeVisitorCardsCount, setActiveVisitorCardsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [buildingsList, syncData] = await Promise.all([
          buildingsService.list(),
          syncService.pull(),
        ]);
        setBuildings(buildingsList);
        setVisitSessions(
          syncData.visitSessions?.sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          ) ?? []
        );
        const activeCount =
          syncData.visitorCards?.filter((vc) => vc.isActive).length ?? 0;
        setActiveVisitorCardsCount(activeCount);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load dashboard data'
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const recentVisits = visitSessions.slice(0, 5);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${user?.name ?? user?.email}`}
      />
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        {loading && (
          <div className="rounded-lg bg-white p-12 text-center text-gray-500">
            Loading...
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
        {!loading && !error && (
          <>
            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <SummaryCard title="Total buildings" value={buildings.length} />
              <SummaryCard
                title="Active visitor cards"
                value={activeVisitorCardsCount}
              />
              <SummaryCard
                title="Recent visits"
                value={visitSessions.length}
              />
            </div>
            <div className="mb-8 rounded-lg border border-gray-200 bg-white shadow-sm">
              <h2 className="border-b border-gray-200 px-4 py-3 text-sm font-medium text-gray-900">
                Buildings
              </h2>
              {buildings.length === 0 ? (
                <p className="px-4 py-6 text-sm text-gray-500">
                  No buildings yet
                </p>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {buildings.map((b) => (
                    <li key={b.id} className="px-4 py-3">
                      <Link
                        href="/dashboard/buildings"
                        className="font-medium text-gray-900 hover:text-gray-600"
                      >
                        {b.name}
                      </Link>
                      <p className="text-sm text-gray-500">{b.address}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
              <h2 className="border-b border-gray-200 px-4 py-3 text-sm font-medium text-gray-900">
                Recent visitor history
              </h2>
              {recentVisits.length === 0 ? (
                <p className="px-4 py-6 text-sm text-gray-500">
                  No recent visits
                </p>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {recentVisits.map((vs) => (
                    <li key={vs.id} className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">
                        Visit session {vs.id.slice(0, 8)}...
                      </p>
                      <p className="text-xs text-gray-500">
                        Status: {vs.status} • Updated{' '}
                        {formatDate(vs.updatedAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="mt-8">
              <h2 className="mb-4 text-lg font-medium text-gray-900">
                Quick links
              </h2>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="block rounded-md border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    >
                      {link.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </>
  );
}
