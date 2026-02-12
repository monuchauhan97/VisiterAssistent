'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { visitHistoryService } from '@/services/visitHistory.service';
import type { VisitSessionListItem } from '@/types/visitHistory';

function toIsoStartOfDay(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toISOString();
}

function toIsoEndOfDay(dateStr: string): string {
  const d = new Date(`${dateStr}T23:59:59.999`);
  return d.toISOString();
}

function formatDate(value: string) {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
}

export default function VisitHistoryPage() {
  const [sessions, setSessions] = useState<VisitSessionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [fromDate, setFromDate] = useState(''); // YYYY-MM-DD
  const [toDate, setToDate] = useState(''); // YYYY-MM-DD
  const [isFiltering, setIsFiltering] = useState(false);

  const queryParams = useMemo(() => {
    const params: { from?: string; to?: string } = {};
    if (fromDate) params.from = toIsoStartOfDay(fromDate);
    if (toDate) params.to = toIsoEndOfDay(toDate);
    return params;
  }, [fromDate, toDate]);

  const load = async (params?: { from?: string; to?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const list = await visitHistoryService.list(params);
      setSessions(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load visit history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const onFilterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsFiltering(true);
    try {
      await load(queryParams);
    } finally {
      setIsFiltering(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Visit History"
        description="View visit sessions and history"
      />
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <form
          onSubmit={onFilterSubmit}
          className="mb-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                From
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                To
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={isFiltering}
                className="inline-flex w-full items-center justify-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isFiltering ? 'Filtering…' : 'Apply filter'}
              </button>
            </div>
          </div>
        </form>

        {loading && (
          <div className="rounded-lg bg-white p-10 text-center text-gray-500">
            Loading...
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && sessions.length === 0 && (
          <EmptyState message="No visit sessions found" />
        )}

        {!loading && !error && sessions.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Destination
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-900">
                        {formatDate(s.date)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {s.destination || '-'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                        {s.status}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                        <Link
                          href={`/dashboard/visit-history/${s.id}`}
                          className="font-medium text-gray-700 hover:text-gray-900"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
