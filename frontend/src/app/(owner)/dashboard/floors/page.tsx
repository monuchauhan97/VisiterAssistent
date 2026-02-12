'use client';

import { useEffect, useState } from 'react';
import { buildingsService } from '@/services/buildings.service';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import type { Building } from '@/types/building';
import type { Floor } from '@/types/floor';

function formatDate(value: string | undefined) {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleDateString();
  } catch {
    return '-';
  }
}

export default function FloorsPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [floorsByBuilding, setFloorsByBuilding] = useState<Record<string, Floor[]>>({});
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [floorsLoading, setFloorsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    buildingsService
      .list()
      .then((list) => {
        setBuildings(list);
        if (list.length > 0 && !selectedBuildingId) {
          setSelectedBuildingId(list[0].id);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedBuildingId) return;
    setFloorsLoading(true);
    buildingsService
      .getFloors(selectedBuildingId)
      .then((floors) =>
        setFloorsByBuilding((prev) => ({ ...prev, [selectedBuildingId]: floors }))
      )
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load floors'))
      .finally(() => setFloorsLoading(false));
  }, [selectedBuildingId]);

  const floors = selectedBuildingId ? floorsByBuilding[selectedBuildingId] ?? [] : [];
  const selectedBuilding = buildings.find((b) => b.id === selectedBuildingId);

  return (
    <>
      <PageHeader
        title="Floors"
        description="View floors by building"
      />
      <div className="px-4 py-6 sm:px-6 lg:px-8">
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
          <EmptyState message="No buildings found. Add a building first." />
        )}
        {!loading && !error && buildings.length > 0 && (
          <>
            <label className="mb-4 block text-sm font-medium text-gray-700">
              Building
            </label>
            <select
              value={selectedBuildingId}
              onChange={(e) => setSelectedBuildingId(e.target.value)}
              className="mb-6 block w-full max-w-md rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            {selectedBuilding && (
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                <h2 className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                  Floors in {selectedBuilding.name}
                </h2>
                {floorsLoading ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500">
                    Loading floors...
                  </div>
                ) : floors.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500">
                    No floors in this building
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {floors.map((f) => (
                      <li key={f.id} className="px-4 py-4 sm:px-6">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{f.floorName}</p>
                            <p className="text-sm text-gray-500">
                              Floor {f.floorNumber}
                              {f.colorCode && (
                                <span className="ml-2">({f.colorCode})</span>
                              )}
                            </p>
                          </div>
                          <p className="text-xs text-gray-400">
                            Created {formatDate(f.createdAt)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
