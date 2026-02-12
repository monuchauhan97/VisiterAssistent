'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { buildingsService } from '@/services/buildings.service';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import type { Building } from '@/types/building';

function formatDate(value: string | undefined) {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleDateString();
  } catch {
    return '-';
  }
}

export default function BuildingsPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    buildingsService
      .list()
      .then(setBuildings)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader
        title="Buildings"
        description="View and manage your buildings"
      />
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-end">
          <Link
            href="/dashboard/buildings/new"
            className="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            Create building
          </Link>
        </div>
        {loading && (
          <div className="rounded-lg bg-white p-8 text-center text-gray-500">
            Loading...
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
        {!loading && !error && buildings.length === 0 && (
          <EmptyState message="No buildings found" />
        )}
        {!loading && !error && buildings.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <ul className="divide-y divide-gray-200">
              {buildings.map((b) => (
                <li
                  key={b.id}
                  className="px-4 py-4 sm:px-6"
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{b.name}</p>
                      <p className="text-sm text-gray-500">{b.address}</p>
                      {b.description && (
                        <p className="mt-1 text-sm text-gray-600">{b.description}</p>
                      )}
                      <Link
                        href={`/dashboard/buildings/${b.id}/floors`}
                        className="mt-2 inline-block text-sm font-medium text-gray-700 hover:text-gray-900"
                      >
                        View floors →
                      </Link>
                    </div>
                    <p className="text-xs text-gray-400">
                      Created {formatDate(b.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  );
}
