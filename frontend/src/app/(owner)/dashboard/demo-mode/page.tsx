'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { buildingsService } from '@/services/buildings.service';
import { floorsService } from '@/services/floors.service';
import { visitHistoryService } from '@/services/visitHistory.service';
import type { Building } from '@/types/building';
import type { Floor } from '@/types/floor';
import type { BlueprintElement } from '@/types/blueprint';
import type { VisitSession } from '@/types/visitHistory';

function sortFloors(a: Floor, b: Floor) {
  return a.floorNumber - b.floorNumber;
}

export default function DemoModePage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);

  const [buildingId, setBuildingId] = useState('');

  const [startFloorId, setStartFloorId] = useState('');
  const [startPois, setStartPois] = useState<BlueprintElement[]>([]);
  const [startLocationId, setStartLocationId] = useState('');

  const [destFloorId, setDestFloorId] = useState('');
  const [destPois, setDestPois] = useState<BlueprintElement[]>([]);
  const [destinationElementId, setDestinationElementId] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [createdSession, setCreatedSession] = useState<VisitSession | null>(null);

  const destinationLabel = useMemo(() => {
    const poi = destPois.find((p) => p.id === destinationElementId);
    return poi ? `${poi.name} (${poi.type})` : '—';
  }, [destPois, destinationElementId]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const list = await buildingsService.list();
        setBuildings(list);
        if (list.length > 0) {
          setBuildingId(list[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load buildings');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  useEffect(() => {
    if (!buildingId) {
      setFloors([]);
      setStartFloorId('');
      setDestFloorId('');
      return;
    }
    setError(null);
    buildingsService
      .getFloors(buildingId)
      .then((f) => {
        const sorted = f.slice().sort(sortFloors);
        setFloors(sorted);
        setStartFloorId(sorted[0]?.id ?? '');
        setDestFloorId(sorted[0]?.id ?? '');
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load floors')
      );
  }, [buildingId]);

  useEffect(() => {
    if (!startFloorId) {
      setStartPois([]);
      setStartLocationId('');
      return;
    }
    floorsService
      .getBlueprint(startFloorId)
      .then((els) => {
        setStartPois(els);
        setStartLocationId(els[0]?.id ?? '');
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load start POIs')
      );
  }, [startFloorId]);

  useEffect(() => {
    if (!destFloorId) {
      setDestPois([]);
      setDestinationElementId('');
      return;
    }
    floorsService
      .getBlueprint(destFloorId)
      .then((els) => {
        setDestPois(els);
        setDestinationElementId(els[0]?.id ?? '');
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load destination POIs')
      );
  }, [destFloorId]);

  const startDemo = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedSession(null);

    if (!buildingId) {
      setError('Building is required');
      return;
    }
    if (!startLocationId) {
      setError('Start location is required (add POIs to the floor first)');
      return;
    }
    if (!destinationElementId) {
      setError('Destination is required (add POIs to the floor first)');
      return;
    }

    setCreating(true);
    try {
      // Backend demo endpoint only persists building + start location.
      // Destination is selected here for the demo flow UI (read-only reference).
      const session = await visitHistoryService.startDemo({
        buildingId,
        startLocationId,
      });
      setCreatedSession(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start demo session');
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Demo Mode"
        description="Start a demo session for testing. Demo sessions are clearly labeled and do not represent real visits."
      />

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">DEMO MODE</p>
          <p className="mt-1 text-sm text-amber-800">
            Use this to test navigation setup without creating a real visitor visit.
          </p>
        </div>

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

        {!loading && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-semibold text-gray-900">
                  Demo setup
                </h2>
                <form onSubmit={startDemo} className="mt-4 space-y-5" noValidate>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Building
                    </label>
                    <select
                      value={buildingId}
                      onChange={(e) => setBuildingId(e.target.value)}
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                    >
                      {buildings.length === 0 ? (
                        <option value="">No buildings</option>
                      ) : (
                        buildings.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))
                      )}
                    </select>
                    <p className="mt-1 text-xs text-gray-500">
                      If you don’t see a building, create one first in Buildings.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Start floor
                      </label>
                      <select
                        value={startFloorId}
                        onChange={(e) => setStartFloorId(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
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

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Start location (POI)
                      </label>
                      <select
                        value={startLocationId}
                        onChange={(e) => setStartLocationId(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                      >
                        {startPois.length === 0 ? (
                          <option value="">No POIs</option>
                        ) : (
                          startPois.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.type})
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Destination floor
                      </label>
                      <select
                        value={destFloorId}
                        onChange={(e) => setDestFloorId(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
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

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Destination (POI)
                      </label>
                      <select
                        value={destinationElementId}
                        onChange={(e) => setDestinationElementId(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                      >
                        {destPois.length === 0 ? (
                          <option value="">No POIs</option>
                        ) : (
                          destPois.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.type})
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={creating || buildings.length === 0}
                    className="inline-flex w-full items-center justify-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {creating ? 'Starting…' : 'Start demo session'}
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-sm font-semibold text-gray-900">
                  Demo session
                </h2>
                {!createdSession ? (
                  <p className="mt-2 text-sm text-gray-600">
                    Start a demo session to see details here.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    <div className="rounded-md bg-amber-50 p-3 text-xs text-amber-900">
                      This is a <span className="font-semibold">DEMO</span> session.
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500">Session ID</p>
                      <p className="mt-1 break-all font-mono text-xs text-gray-900">
                        {createdSession.id}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500">Destination</p>
                      <p className="mt-1 text-sm text-gray-900">{destinationLabel}</p>
                    </div>
                    <Link
                      href={`/dashboard/visit-history/${createdSession.id}`}
                      className="inline-flex w-full items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      View session details →
                    </Link>
                    <p className="text-xs text-gray-500">
                      Note: demo sessions may not appear in the Visit History list.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-900">
                  Need POIs?
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                  Add POIs in the Blueprint Editor first.
                </p>
                <Link
                  href="/dashboard/blueprints"
                  className="mt-3 inline-block text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  Go to Blueprints →
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            ← Back to dashboard
          </Link>
        </div>
      </div>
    </>
  );
}

