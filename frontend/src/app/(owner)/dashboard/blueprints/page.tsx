'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { buildingsService } from '@/services/buildings.service';
import { floorsService } from '@/services/floors.service';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import type { Building } from '@/types/building';
import type { Floor } from '@/types/floor';
import type { BlueprintElement } from '@/types/blueprint';

function formatDate(value: string | undefined) {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleDateString();
  } catch {
    return '-';
  }
}

export default function BlueprintsPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [blueprintElements, setBlueprintElements] = useState<BlueprintElement[]>([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');
  const [selectedFloorId, setSelectedFloorId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [blueprintLoading, setBlueprintLoading] = useState(false);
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
    if (!selectedBuildingId) {
      setFloors([]);
      setSelectedFloorId('');
      return;
    }
    buildingsService
      .getFloors(selectedBuildingId)
      .then((list) => {
        setFloors(list);
        setSelectedFloorId(list.length > 0 ? list[0].id : '');
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load floors'));
  }, [selectedBuildingId]);

  useEffect(() => {
    if (!selectedFloorId) {
      setBlueprintElements([]);
      setBlueprintLoading(false);
      return;
    }
    setBlueprintLoading(true);
    floorsService
      .getBlueprint(selectedFloorId)
      .then(setBlueprintElements)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load blueprint'))
      .finally(() => setBlueprintLoading(false));
  }, [selectedFloorId]);

  return (
    <>
      <PageHeader
        title="Blueprints"
        description="View blueprint elements by building and floor"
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
            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Building
                </label>
                <select
                  value={selectedBuildingId}
                  onChange={(e) => setSelectedBuildingId(e.target.value)}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                >
                  {buildings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Floor
                </label>
                <select
                  value={selectedFloorId}
                  onChange={(e) => setSelectedFloorId(e.target.value)}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                >
                  {floors.length === 0 ? (
                    <option value="">No floors</option>
                  ) : (
                    floors.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.floorName} (Floor {f.floorNumber})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>
            <div className="mb-6 flex items-center justify-end">
              <Link
                href={
                  selectedFloorId
                    ? `/dashboard/blueprints/editor/${selectedFloorId}`
                    : '/dashboard/blueprints'
                }
                aria-disabled={!selectedFloorId}
                className={`inline-flex items-center rounded-md px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 ${
                  selectedFloorId
                    ? 'bg-gray-900 text-white hover:bg-gray-800'
                    : 'cursor-not-allowed bg-gray-200 text-gray-500'
                }`}
              >
                Open editor
              </Link>
            </div>
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
              <h2 className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                Blueprint elements
              </h2>
              {blueprintLoading ? (
                <div className="px-4 py-8 text-center text-sm text-gray-500">
                  Loading blueprint...
                </div>
              ) : blueprintElements.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-gray-500">
                  No blueprint elements on this floor
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {blueprintElements.map((el) => (
                    <li key={el.id} className="px-4 py-4 sm:px-6">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{el.name}</p>
                          <p className="text-sm text-gray-500">
                            Type: {el.type}
                            {el.isLandmark && (
                              <span className="ml-2 text-gray-600">(Landmark)</span>
                            )}
                          </p>
                          <p className="text-xs text-gray-400">
                            Position: ({el.x}, {el.y}) Size: {el.width}×{el.height}
                          </p>
                        </div>
                        <p className="text-xs text-gray-400">
                          Created {formatDate(el.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
