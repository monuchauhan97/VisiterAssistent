'use client';

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/PageHeader';
import { floorsService } from '@/services/floors.service';
import { blueprintsService } from '@/services/blueprints.service';
import type {
  BlueprintElement,
  BlueprintElementType,
  UpdateBlueprintElementDto,
} from '@/types/blueprint';

type DirtyMap = Record<string, Partial<UpdateBlueprintElementDto>>;

function clampNonNegative(n: number) {
  return n < 0 ? 0 : n;
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function formatType(t: string) {
  return t.replaceAll('_', ' ');
}

function generateQrId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (crypto as any).randomUUID() as string;
  }
  return `cp_${Date.now()}_${Math.random().toString(16).slice(2, 10)}`;
}

const DEFAULT_SIZE: Record<BlueprintElementType, { width: number; height: number }> = {
  ROOM: { width: 160, height: 120 },
  OBJECT: { width: 80, height: 80 },
  CHECKPOINT: { width: 60, height: 60 },
};

export default function BlueprintEditorPage() {
  const params = useParams<{ floorId: string }>();
  const floorId = params?.floorId;

  const svgRef = useRef<SVGSVGElement | null>(null);

  const [elements, setElements] = useState<BlueprintElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dirty, setDirty] = useState<DirtyMap>({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Create POI
  const [createType, setCreateType] = useState<BlueprintElementType>('ROOM');
  const [createName, setCreateName] = useState('');
  const [createX, setCreateX] = useState('50');
  const [createY, setCreateY] = useState('50');
  const [createError, setCreateError] = useState<string | null>(null);
  const [createFieldErrors, setCreateFieldErrors] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState(false);
  const [lastCheckpointQrId, setLastCheckpointQrId] = useState<string | null>(null);

  // Drag state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number } | null>(null);

  useEffect(() => {
    if (!floorId) return;
    setLoading(true);
    setError(null);
    setSaveMessage(null);
    floorsService
      .getBlueprint(floorId)
      .then((els) => {
        setElements(els);
        setSelectedId(els[0]?.id ?? null);
        setDirty({});
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load blueprint')
      )
      .finally(() => setLoading(false));
  }, [floorId]);

  const selected = useMemo(
    () => elements.find((e) => e.id === selectedId) ?? null,
    [elements, selectedId]
  );

  const viewBox = useMemo(() => {
    // Compute a reasonable viewBox that fits all elements
    const padding = 50;
    const minX = 0;
    const minY = 0;
    const maxX = Math.max(
      1000,
      ...elements.map((e) => (e.x ?? 0) + (e.width ?? 0))
    );
    const maxY = Math.max(
      700,
      ...elements.map((e) => (e.y ?? 0) + (e.height ?? 0))
    );
    const width = maxX + padding;
    const height = maxY + padding;
    return { x: minX, y: minY, width, height };
  }, [elements]);

  const toSvgPoint = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      const scaleX = viewBox.width / rect.width;
      const scaleY = viewBox.height / rect.height;
      const x = (clientX - rect.left) * scaleX + viewBox.x;
      const y = (clientY - rect.top) * scaleY + viewBox.y;
      return { x, y };
    },
    [viewBox]
  );

  const markDirty = useCallback((id: string, patch: Partial<UpdateBlueprintElementDto>) => {
    setDirty((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? {}), ...patch },
    }));
  }, []);

  const updateElement = useCallback(
    (id: string, patch: Partial<BlueprintElement>) => {
      setElements((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...patch } : e))
      );
    },
    []
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent, el: BlueprintElement) => {
      e.preventDefault();
      e.stopPropagation();

      setSelectedId(el.id);
      setDraggingId(el.id);

      const pt = toSvgPoint(e.clientX, e.clientY);
      if (!pt) return;

      dragOffsetRef.current = { dx: pt.x - el.x, dy: pt.y - el.y };

      // Capture pointer so we keep receiving move events
      (e.currentTarget as SVGRectElement).setPointerCapture(e.pointerId);
    },
    [toSvgPoint]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!draggingId) return;
      const pt = toSvgPoint(e.clientX, e.clientY);
      const offset = dragOffsetRef.current;
      if (!pt || !offset) return;

      const newX = round2(clampNonNegative(pt.x - offset.dx));
      const newY = round2(clampNonNegative(pt.y - offset.dy));

      updateElement(draggingId, { x: newX, y: newY });
      markDirty(draggingId, { x: newX, y: newY });
    },
    [draggingId, markDirty, toSvgPoint, updateElement]
  );

  const onPointerUp = useCallback(() => {
    setDraggingId(null);
    dragOffsetRef.current = null;
  }, []);

  const onCanvasPointerDown = useCallback(() => {
    setSelectedId(null);
  }, []);

  const hasDirty = Object.keys(dirty).length > 0;

  const saveAll = async () => {
    if (!hasDirty) return;
    setSaving(true);
    setSaveMessage(null);
    setError(null);
    try {
      const entries = Object.entries(dirty);
      for (const [id, patch] of entries) {
        await blueprintsService.update(id, patch);
      }
      setDirty({});
      setSaveMessage('Saved changes');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const reload = async () => {
    if (!floorId) return;
    setLoading(true);
    setError(null);
    setSaveMessage(null);
    try {
      const els = await floorsService.getBlueprint(floorId);
      setElements(els);
      setSelectedId(els[0]?.id ?? null);
      setDirty({});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reload blueprint');
    } finally {
      setLoading(false);
    }
  };

  const createPoi = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreateFieldErrors({});
    setLastCheckpointQrId(null);

    if (!floorId) {
      setCreateError('Floor ID is missing');
      return;
    }

    const nextErrors: Record<string, string> = {};
    if (!createName.trim()) {
      nextErrors.name = 'Name is required';
    }

    const x = Number.parseFloat(createX);
    const y = Number.parseFloat(createY);
    if (!createX.trim()) {
      nextErrors.x = 'X is required';
    } else if (Number.isNaN(x) || x < 0) {
      nextErrors.x = 'X must be a non-negative number';
    }
    if (!createY.trim()) {
      nextErrors.y = 'Y is required';
    } else if (Number.isNaN(y) || y < 0) {
      nextErrors.y = 'Y must be a non-negative number';
    }

    if (Object.keys(nextErrors).length > 0) {
      setCreateFieldErrors(nextErrors);
      return;
    }

    const size = DEFAULT_SIZE[createType];
    const qrCodeId = createType === 'CHECKPOINT' ? generateQrId() : undefined;

    setCreating(true);
    try {
      const created = await blueprintsService.create({
        floorId,
        type: createType,
        name: createName.trim(),
        x: round2(x),
        y: round2(y),
        width: size.width,
        height: size.height,
        isLandmark: false,
        qrCodeId,
      });

      setElements((prev) => [...prev, created]);
      setSelectedId(created.id);

      if (created.type === 'CHECKPOINT' && created.qrCodeId) {
        setLastCheckpointQrId(created.qrCodeId);
      }

      setCreateName('');
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Failed to create POI'
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Blueprint editor"
        description="Select and drag elements. Edit name/landmark and save."
      />
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/dashboard/blueprints"
            className="text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            ← Back to blueprints
          </Link>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={reload}
              disabled={loading || saving}
              className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Reload
            </button>
            <button
              type="button"
              onClick={saveAll}
              disabled={!hasDirty || saving || loading}
              className="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
        {saveMessage && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {saveMessage}
          </div>
        )}

        {loading ? (
          <div className="rounded-lg bg-white p-10 text-center text-gray-500">
            Loading...
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                  Canvas
                </div>
                <div className="p-4">
                  <svg
                    ref={svgRef}
                    viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
                    className="h-[520px] w-full rounded-md border border-gray-200 bg-white"
                    onPointerDown={onCanvasPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                  >
                    {/* simple grid */}
                    <defs>
                      <pattern
                        id="grid"
                        width="50"
                        height="50"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 50 0 L 0 0 0 50"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="1"
                        />
                      </pattern>
                    </defs>
                    <rect
                      x={viewBox.x}
                      y={viewBox.y}
                      width={viewBox.width}
                      height={viewBox.height}
                      fill="url(#grid)"
                    />

                    {elements.map((el) => {
                      const isSelected = el.id === selectedId;
                      return (
                        <g key={el.id}>
                          <rect
                            x={el.x}
                            y={el.y}
                            width={el.width}
                            height={el.height}
                            rx={6}
                            ry={6}
                            fill={el.isLandmark ? '#fef3c7' : '#e5e7eb'}
                            stroke={isSelected ? '#111827' : '#9ca3af'}
                            strokeWidth={isSelected ? 3 : 1}
                            style={{ cursor: 'grab' }}
                            onPointerDown={(e) => onPointerDown(e, el)}
                          />
                          <text
                            x={el.x + 8}
                            y={el.y + 18}
                            fontSize="12"
                            fill="#111827"
                            pointerEvents="none"
                          >
                            {el.name}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                  <p className="mt-2 text-xs text-gray-500">
                    Tip: Click an element to select. Drag to move.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="space-y-6">
                <div className="rounded-lg border border-gray-200 bg-white">
                  <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                    Create POI
                  </div>
                  <div className="p-4">
                    {createError && (
                      <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                        {createError}
                      </div>
                    )}
                    {lastCheckpointQrId && (
                      <div className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        Checkpoint QR ID: <span className="font-mono">{lastCheckpointQrId}</span>
                      </div>
                    )}
                    <form className="space-y-4" onSubmit={createPoi} noValidate>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Type
                        </label>
                        <select
                          value={createType}
                          onChange={(e) => setCreateType(e.target.value as BlueprintElementType)}
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                        >
                          <option value="ROOM">ROOM</option>
                          <option value="OBJECT">OBJECT</option>
                          <option value="CHECKPOINT">CHECKPOINT</option>
                        </select>
                        <p className="mt-1 text-xs text-gray-500">
                          For checkpoints, a QR ID is generated automatically.
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Name
                        </label>
                        <input
                          value={createName}
                          onChange={(e) => setCreateName(e.target.value)}
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                          placeholder="e.g. Lobby"
                          aria-invalid={!!createFieldErrors.name}
                        />
                        {createFieldErrors.name && (
                          <p className="mt-1 text-sm text-red-600">{createFieldErrors.name}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            X
                          </label>
                          <input
                            value={createX}
                            onChange={(e) => setCreateX(e.target.value)}
                            inputMode="decimal"
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                            placeholder="0"
                            aria-invalid={!!createFieldErrors.x}
                          />
                          {createFieldErrors.x && (
                            <p className="mt-1 text-sm text-red-600">{createFieldErrors.x}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Y
                          </label>
                          <input
                            value={createY}
                            onChange={(e) => setCreateY(e.target.value)}
                            inputMode="decimal"
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                            placeholder="0"
                            aria-invalid={!!createFieldErrors.y}
                          />
                          {createFieldErrors.y && (
                            <p className="mt-1 text-sm text-red-600">{createFieldErrors.y}</p>
                          )}
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={creating || loading || saving}
                        className="inline-flex w-full items-center justify-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {creating ? 'Creating…' : 'Create POI'}
                      </button>
                    </form>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 bg-white">
                  <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                    Properties
                  </div>
                  <div className="p-4">
                    {!selected ? (
                      <p className="text-sm text-gray-500">
                        Select an element to edit its properties.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs font-medium text-gray-500">Type</p>
                          <p className="mt-1 text-sm text-gray-900">
                            {formatType(selected.type)}
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Name
                          </label>
                          <input
                            value={selected.name}
                            onChange={(e) => {
                              const name = e.target.value;
                              updateElement(selected.id, { name });
                              markDirty(selected.id, { name });
                            }}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 sm:text-sm"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            id="isLandmark"
                            type="checkbox"
                            checked={selected.isLandmark}
                            onChange={(e) => {
                              const isLandmark = e.target.checked;
                              updateElement(selected.id, { isLandmark });
                              markDirty(selected.id, { isLandmark });
                            }}
                            className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-500"
                          />
                          <label
                            htmlFor="isLandmark"
                            className="text-sm font-medium text-gray-700"
                          >
                            Landmark
                          </label>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-xs font-medium text-gray-500">X</p>
                            <p className="mt-1 text-sm text-gray-900">
                              {selected.x}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500">Y</p>
                            <p className="mt-1 text-sm text-gray-900">
                              {selected.y}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500">
                              Width
                            </p>
                            <p className="mt-1 text-sm text-gray-900">
                              {selected.width}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500">
                              Height
                            </p>
                            <p className="mt-1 text-sm text-gray-900">
                              {selected.height}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-md bg-gray-50 p-3 text-xs text-gray-600">
                          Unsaved changes: {hasDirty ? 'Yes' : 'No'}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

