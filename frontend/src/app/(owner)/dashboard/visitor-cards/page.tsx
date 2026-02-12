'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { QrCode } from '@/components/QrCode';
import { buildingsService } from '@/services/buildings.service';
import { visitorCardsService } from '@/services/visitorCards.service';
import { floorsService } from '@/services/floors.service';
import type { Building } from '@/types/building';
import type { Floor } from '@/types/floor';
import type { BlueprintElement } from '@/types/blueprint';
import type { VisitorCard } from '@/types/visitorCard';

export default function VisitorCardsPage() {
  const [cards, setCards] = useState<VisitorCard[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [pois, setPois] = useState<BlueprintElement[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create form
  const [buildingId, setBuildingId] = useState('');
  const [floorId, setFloorId] = useState('');
  const [destinationElementId, setDestinationElementId] = useState('');
  const [purpose, setPurpose] = useState('');
  const [expiresAtLocal, setExpiresAtLocal] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [lastCreated, setLastCreated] = useState<VisitorCard | null>(null);

  const qrPayload = useMemo(() => {
    if (!lastCreated) return null;
    // Encode a stable payload that scanners can parse. (No hardcoded URL)
    return `VISITOR_CARD:${lastCreated.id}`;
  }, [lastCreated]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [cards, buildings] = await Promise.all([
          visitorCardsService.list(),
          buildingsService.list(),
        ]);
        setCards(cards);
        setBuildings(buildings);
        if (buildings.length > 0) {
          setBuildingId(buildings[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!buildingId) {
      setFloors([]);
      setFloorId('');
      return;
    }
    setCreateError(null);
    buildingsService
      .getFloors(buildingId)
      .then((list) => {
        setFloors(list);
        setFloorId(list[0]?.id ?? '');
      })
      .catch((err) =>
        setCreateError(err instanceof Error ? err.message : 'Failed to load floors')
      );
  }, [buildingId]);

  useEffect(() => {
    if (!floorId) {
      setPois([]);
      setDestinationElementId('');
      return;
    }
    setCreateError(null);
    floorsService
      .getBlueprint(floorId)
      .then((els) => {
        setPois(els);
        setDestinationElementId(els[0]?.id ?? '');
      })
      .catch((err) =>
        setCreateError(err instanceof Error ? err.message : 'Failed to load POIs')
      );
  }, [floorId]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setFieldErrors({});
    setLastCreated(null);

    const nextErrors: Record<string, string> = {};
    if (!buildingId) nextErrors.buildingId = 'Building is required';
    if (!purpose.trim()) nextErrors.purpose = 'Purpose is required';
    if (!destinationElementId) nextErrors.destinationElementId = 'Destination POI is required';

    let expiresAtIso: string | undefined;
    if (expiresAtLocal.trim()) {
      const d = new Date(expiresAtLocal);
      if (Number.isNaN(d.getTime())) {
        nextErrors.expiresAt = 'Expiry time is invalid';
      } else {
        expiresAtIso = d.toISOString();
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setCreating(true);
    try {
      const created = await visitorCardsService.create({
        buildingId,
        purpose: purpose.trim(),
        destinationElementId,
        expiresAt: expiresAtIso,
      });
      setLastCreated(created);
      setCards((prev) => [created, ...prev]);
      setPurpose('');
      setExpiresAtLocal('');
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create visitor card');
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Visitor Cards"
        description="Manage visitor cards"
      />
      <div className="px-4 py-6 sm:px-6 lg:px-8">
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

        {!loading && !error && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                  Visitor cards
                </div>
                {cards.length === 0 ? (
                  <div className="p-6">
                    <EmptyState message="No visitor cards found" />
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {cards.map((c) => (
                      <li key={c.id} className="px-4 py-4 sm:px-6">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{c.purpose}</p>
                            <p className="mt-1 text-xs text-gray-500">
                              ID: <span className="font-mono">{c.id}</span>
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              Active: {c.isActive ? 'Yes' : 'No'}
                              {c.expiresAt ? (
                                <span className="ml-2">
                                  Expires: {new Date(c.expiresAt).toLocaleString()}
                                </span>
                              ) : (
                                <span className="ml-2">No expiry</span>
                              )}
                            </p>
                            <Link
                              href={`/dashboard/visitor-cards/${c.id}/permissions`}
                              className="mt-2 inline-block text-sm font-medium text-gray-700 hover:text-gray-900"
                            >
                              Configure permissions →
                            </Link>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                  Create visitor card
                </div>
                <div className="p-4">
                  {createError && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      {createError}
                    </div>
                  )}

                  <form className="space-y-4" onSubmit={handleCreate} noValidate>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Building
                      </label>
                      <select
                        value={buildingId}
                        onChange={(e) => setBuildingId(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                        aria-invalid={!!fieldErrors.buildingId}
                      >
                        {buildings.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.buildingId && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.buildingId}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Floor
                      </label>
                      <select
                        value={floorId}
                        onChange={(e) => setFloorId(e.target.value)}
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
                        Destination POI
                      </label>
                      <select
                        value={destinationElementId}
                        onChange={(e) => setDestinationElementId(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                        aria-invalid={!!fieldErrors.destinationElementId}
                      >
                        {pois.length === 0 ? (
                          <option value="">No POIs</option>
                        ) : (
                          pois.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.type})
                            </option>
                          ))
                        )}
                      </select>
                      {fieldErrors.destinationElementId && (
                        <p className="mt-1 text-sm text-red-600">
                          {fieldErrors.destinationElementId}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Purpose
                      </label>
                      <input
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                        placeholder="e.g. Client meeting"
                        aria-invalid={!!fieldErrors.purpose}
                      />
                      {fieldErrors.purpose && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.purpose}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Expiry time (optional)
                      </label>
                      <input
                        type="datetime-local"
                        value={expiresAtLocal}
                        onChange={(e) => setExpiresAtLocal(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                        aria-invalid={!!fieldErrors.expiresAt}
                      />
                      {fieldErrors.expiresAt && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.expiresAt}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={creating}
                      className="inline-flex w-full items-center justify-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {creating ? 'Creating…' : 'Create visitor card'}
                    </button>
                  </form>

                  {lastCreated && qrPayload && (
                    <div className="mt-6 border-t border-gray-200 pt-6">
                      <h3 className="text-sm font-medium text-gray-900">
                        Generated QR code
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        Link/payload:
                      </p>
                      <div className="mt-2 rounded-md bg-gray-50 p-2 text-xs text-gray-800">
                        <span className="font-mono break-all">{qrPayload}</span>
                      </div>
                      <div className="mt-4 flex justify-center">
                        <QrCode value={qrPayload} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
