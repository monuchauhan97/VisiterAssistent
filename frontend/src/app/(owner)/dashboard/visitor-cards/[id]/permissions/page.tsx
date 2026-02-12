'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/PageHeader';
import { visitorCardsService } from '@/services/visitorCards.service';
import { visitorPermissionsService } from '@/services/visitorPermissions.service';
import type { VisitorCard } from '@/types/visitorCard';
import type { VisitorPermission, UpdateVisitorPermissionDto } from '@/types/visitorPermission';

type ApiErrorWithStatus = Error & { statusCode?: number; status?: string };

const DEFAULT_PERMS: UpdateVisitorPermissionDto = {
  allowLocationChange: false,
  allowHelpRequest: false,
  allowReNavigation: false,
  allowFeedback: false,
};

function toBoolean(v: boolean | undefined, fallback: boolean) {
  return v === undefined ? fallback : v;
}

export default function VisitorPermissionsPage() {
  const params = useParams<{ id: string }>();
  const visitorCardId = params?.id;

  const saveSeq = useRef(0);

  const [card, setCard] = useState<VisitorCard | null>(null);
  const [permission, setPermission] = useState<VisitorPermission | null>(null);
  const [draft, setDraft] = useState<UpdateVisitorPermissionDto>(DEFAULT_PERMS);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const effective = useMemo(() => {
    return {
      allowLocationChange: toBoolean(draft.allowLocationChange, false),
      allowHelpRequest: toBoolean(draft.allowHelpRequest, false),
      allowReNavigation: toBoolean(draft.allowReNavigation, false),
      allowFeedback: toBoolean(draft.allowFeedback, false),
    };
  }, [draft]);

  useEffect(() => {
    if (!visitorCardId) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      setSaveError(null);
      setSavedMessage(null);
      try {
        const fetchedCard = await visitorCardsService.getById(visitorCardId);
        setCard(fetchedCard);

        try {
          const perms = await visitorPermissionsService.getByVisitorCardId(visitorCardId);
          setPermission(perms);
          setDraft({
            allowLocationChange: perms.allowLocationChange,
            allowHelpRequest: perms.allowHelpRequest,
            allowReNavigation: perms.allowReNavigation,
            allowFeedback: perms.allowFeedback,
          });
        } catch (err) {
          const e = err as ApiErrorWithStatus;
          // If not created yet, default to all false.
          if (e?.statusCode === 404) {
            setPermission(null);
            setDraft(DEFAULT_PERMS);
          } else {
            throw err;
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load permissions');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [visitorCardId]);

  const save = async (next: UpdateVisitorPermissionDto, prev: UpdateVisitorPermissionDto) => {
    if (!visitorCardId) return;
    setSaving(true);
    setSaveError(null);
    setSavedMessage(null);
    const seq = ++saveSeq.current;
    try {
      const saved = await visitorPermissionsService.upsertByVisitorCardId(visitorCardId, next);
      if (seq !== saveSeq.current) return; // ignore stale
      setPermission(saved);
      setDraft({
        allowLocationChange: saved.allowLocationChange,
        allowHelpRequest: saved.allowHelpRequest,
        allowReNavigation: saved.allowReNavigation,
        allowFeedback: saved.allowFeedback,
      });
      setSavedMessage('Permissions saved');
    } catch (err) {
      if (seq !== saveSeq.current) return;
      setDraft(prev); // revert
      setSaveError(err instanceof Error ? err.message : 'Failed to save permissions');
    } finally {
      if (seq === saveSeq.current) setSaving(false);
    }
  };

  const toggle = (key: keyof UpdateVisitorPermissionDto) => {
    const prev = draft;
    const next = { ...draft, [key]: !toBoolean(draft[key] as boolean | undefined, false) };
    setDraft(next);
    void save(next, prev);
  };

  return (
    <>
      <PageHeader
        title="Visitor permissions"
        description="Configure what actions the visitor can perform"
      />

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/dashboard/visitor-cards"
            className="text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            ← Back to visitor cards
          </Link>
          <div className="text-xs text-gray-500">
            {saving ? 'Saving…' : permission ? 'Configured' : 'Not configured yet'}
          </div>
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

        {!loading && !error && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-sm font-semibold text-gray-900">Visitor card</h2>
                <p className="mt-2 text-sm text-gray-700">{card?.purpose ?? '—'}</p>
                <p className="mt-2 text-xs text-gray-500">
                  ID: <span className="font-mono">{visitorCardId}</span>
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  Active: {card?.isActive ? 'Yes' : 'No'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                  Permissions
                </div>
                <div className="p-6">
                  {saveError && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      {saveError}
                    </div>
                  )}
                  {savedMessage && (
                    <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                      {savedMessage}
                    </div>
                  )}

                  <div className="space-y-4">
                    <ToggleRow
                      label="Allow location change"
                      description="Visitor can change their current location during navigation."
                      checked={effective.allowLocationChange}
                      disabled={saving}
                      onChange={() => toggle('allowLocationChange')}
                    />
                    <ToggleRow
                      label="Allow help request"
                      description="Visitor can submit a help request during the visit."
                      checked={effective.allowHelpRequest}
                      disabled={saving}
                      onChange={() => toggle('allowHelpRequest')}
                    />
                    <ToggleRow
                      label="Allow re-navigation"
                      description="Visitor can re-run navigation steps if they get lost."
                      checked={effective.allowReNavigation}
                      disabled={saving}
                      onChange={() => toggle('allowReNavigation')}
                    />
                    <ToggleRow
                      label="Allow feedback"
                      description="Visitor can submit feedback after the visit."
                      checked={effective.allowFeedback}
                      disabled={saving}
                      onChange={() => toggle('allowFeedback')}
                    />
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500">
                Changes are saved immediately when you toggle a permission.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-gray-200 p-4">
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="mt-1 text-sm text-gray-600">{description}</p>
      </div>
      <button
        type="button"
        onClick={onChange}
        disabled={disabled}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
          checked ? 'bg-gray-900' : 'bg-gray-200'
        }`}
        aria-pressed={checked}
        aria-label={label}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

