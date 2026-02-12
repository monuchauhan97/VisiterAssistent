'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { buildingsService } from '@/services/buildings.service';
import { floorsService } from '@/services/floors.service';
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

export default function BuildingFloorsPage() {
  const params = useParams<{ id: string }>();
  const buildingId = params?.id;

  const [building, setBuilding] = useState<Building | null>(null);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [floorNumber, setFloorNumber] = useState('');
  const [floorName, setFloorName] = useState('');
  const [colorCode, setColorCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title = useMemo(() => {
    if (building?.name) return `Floors • ${building.name}`;
    return 'Floors';
  }, [building?.name]);

  useEffect(() => {
    if (!buildingId) return;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [buildings, floors] = await Promise.all([
          buildingsService.list(),
          buildingsService.getFloors(buildingId),
        ]);
        setBuilding(buildings.find((b) => b.id === buildingId) ?? null);
        setFloors(floors);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load floors');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [buildingId]);

  const handleCreateFloor = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    if (!buildingId) {
      setFormError('Building ID is missing');
      return;
    }

    const nextErrors: Record<string, string> = {};

    const parsedFloorNumber = Number.parseInt(floorNumber, 10);
    if (!floorNumber.trim()) {
      nextErrors.floorNumber = 'Floor number is required';
    } else if (Number.isNaN(parsedFloorNumber)) {
      nextErrors.floorNumber = 'Floor number must be a number';
    }

    if (!floorName.trim()) {
      nextErrors.floorName = 'Floor name is required';
    }

    if (!nextErrors.floorNumber) {
      const alreadyExists = floors.some(
        (f) => f.floorNumber === parsedFloorNumber
      );
      if (alreadyExists) {
        nextErrors.floorNumber = 'This floor number already exists in this building';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await floorsService.create({
        buildingId,
        floorNumber: parsedFloorNumber,
        floorName: floorName.trim(),
        colorCode: colorCode.trim() ? colorCode.trim() : undefined,
      });

      // Refresh floors list
      const updatedFloors = await buildingsService.getFloors(buildingId);
      setFloors(updatedFloors);

      // Reset form
      setFloorNumber('');
      setFloorName('');
      setColorCode('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to add floor');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title={title}
        description="Floors for the selected building"
      />
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/dashboard/buildings"
            className="text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            ← Back to buildings
          </Link>
          <Link
            href="/dashboard/floors"
            className="text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            View all floors page →
          </Link>
        </div>

        {!loading && !error && (
          <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-gray-900">
              Building details
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-gray-500">Name</p>
                <p className="mt-1 text-sm text-gray-900">
                  {building?.name ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">Address</p>
                <p className="mt-1 text-sm text-gray-900">
                  {building?.address ?? '—'}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-gray-500">Description</p>
                <p className="mt-1 text-sm text-gray-900">
                  {building?.description ?? '—'}
                </p>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-gray-900">Add new floor</h2>
            {formError && (
              <div
                className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                role="alert"
              >
                {formError}
              </div>
            )}
            <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={handleCreateFloor} noValidate>
              <div>
                <label className="block text-sm font-medium text-gray-700" htmlFor="floorNumber">
                  Floor number
                </label>
                <input
                  id="floorNumber"
                  name="floorNumber"
                  value={floorNumber}
                  onChange={(e) => setFloorNumber(e.target.value)}
                  inputMode="numeric"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                  placeholder="e.g. 1"
                  aria-invalid={!!fieldErrors.floorNumber}
                  aria-describedby={fieldErrors.floorNumber ? 'floorNumber-error' : undefined}
                />
                {fieldErrors.floorNumber && (
                  <p id="floorNumber-error" className="mt-1 text-sm text-red-600">
                    {fieldErrors.floorNumber}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700" htmlFor="floorName">
                  Floor name
                </label>
                <input
                  id="floorName"
                  name="floorName"
                  value={floorName}
                  onChange={(e) => setFloorName(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                  placeholder="e.g. First Floor"
                  aria-invalid={!!fieldErrors.floorName}
                  aria-describedby={fieldErrors.floorName ? 'floorName-error' : undefined}
                />
                {fieldErrors.floorName && (
                  <p id="floorName-error" className="mt-1 text-sm text-red-600">
                    {fieldErrors.floorName}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700" htmlFor="colorCode">
                  Color code (optional)
                </label>
                <input
                  id="colorCode"
                  name="colorCode"
                  value={colorCode}
                  onChange={(e) => setColorCode(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                  placeholder="e.g. #FF9900"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Adding…' : 'Add floor'}
                </button>
              </div>
            </form>
          </div>
        )}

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

        {!loading && !error && floors.length === 0 && (
          <EmptyState message="No floors found for this building" />
        )}

        {!loading && !error && floors.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <div className="border-b border-gray-200 bg-gray-50 px-4 py-2">
              <h2 className="text-sm font-medium text-gray-700">Floors</h2>
            </div>
            <ul className="divide-y divide-gray-200">
              {floors.map((f) => (
                <li key={f.id} className="px-4 py-4 sm:px-6">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{f.floorName}</p>
                      <p className="text-sm text-gray-500">
                        Floor {f.floorNumber}
                        {f.colorCode && <span className="ml-2">({f.colorCode})</span>}
                      </p>
                    </div>
                    <p className="text-xs text-gray-400">
                      Created {formatDate(f.createdAt)}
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

