'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/PageHeader';
import { visitHistoryService } from '@/services/visitHistory.service';
import { helpRequestsService } from '@/services/helpRequests.service';
import { feedbackService } from '@/services/feedback.service';
import type { VisitSession, VisitStep } from '@/types/visitHistory';
import type { HelpRequest } from '@/types/helpRequest';
import type { Feedback } from '@/types/feedback';

function formatDate(value?: string) {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
}

export default function VisitDetailPage() {
  const params = useParams<{ id: string }>();
  const sessionId = params?.id;

  const [session, setSession] = useState<VisitSession | null>(null);
  const [steps, setSteps] = useState<VisitStep[]>([]);
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [session, steps, helpRequests, feedback] = await Promise.all([
          visitHistoryService.getById(sessionId),
          visitHistoryService.getSteps(sessionId),
          helpRequestsService
            .listBySession(sessionId)
            .catch(() => [] as HelpRequest[]),
          feedbackService
            .listBySession(sessionId)
            .catch(() => [] as Feedback[]),
        ]);
        setSession(session);
        setSteps(steps);
        setHelpRequests(helpRequests);
        setFeedback(feedback);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load visit session');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [sessionId]);

  type TimelineEvent =
    | { t: number; label: 'Started'; detail: string }
    | { t: number; label: 'Step'; detail: string }
    | { t: number; label: 'Help request'; detail: string }
    | { t: number; label: 'Feedback'; detail: string }
    | { t: number; label: 'Ended'; detail: string };

  const timeline: TimelineEvent[] = [];
  if (session) {
    const start = session.startedAt ?? session.createdAt;
    if (start) {
      timeline.push({
        t: new Date(start).getTime(),
        label: 'Started',
        detail: `Status: ${session.status}`,
      });
    }
    if (session.endedAt) {
      timeline.push({
        t: new Date(session.endedAt).getTime(),
        label: 'Ended',
        detail: `Status: ${session.status}`,
      });
    }
  }

  for (const s of steps) {
    timeline.push({
      t: new Date(s.createdAt).getTime(),
      label: 'Step',
      detail: `#${s.stepOrder} • ${s.completed ? 'Completed' : 'Pending'} • ${s.instruction}`,
    });
  }

  for (const hr of helpRequests) {
    timeline.push({
      t: new Date(hr.createdAt).getTime(),
      label: 'Help request',
      detail: `${hr.status} • ${hr.message}`,
    });
  }

  for (const fb of feedback) {
    timeline.push({
      t: new Date(fb.createdAt).getTime(),
      label: 'Feedback',
      detail: `Rating: ${fb.rating}${fb.comment ? ` • ${fb.comment}` : ''}`,
    });
  }

  timeline.sort((a, b) => a.t - b.t);

  return (
    <>
      <PageHeader title="Visit details" description="Session details and steps" />
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/dashboard/visit-history"
            className="text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            ← Back to visit history
          </Link>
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

        {!loading && !error && session && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-sm font-semibold text-gray-900">Session</h2>
                <p className="mt-2 text-xs text-gray-500">
                  ID: <span className="font-mono">{session.id}</span>
                </p>
                <div className="mt-4 space-y-2 text-sm text-gray-700">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-500">Status</span>
                    <span className="font-medium text-gray-900">{session.status}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-500">Started</span>
                    <span className="text-gray-900">{formatDate(session.startedAt)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-500">Ended</span>
                    <span className="text-gray-900">{formatDate(session.endedAt)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                  Timeline
                </div>
                {timeline.length === 0 ? (
                  <div className="p-6 text-sm text-gray-500">No events</div>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {timeline.map((ev, idx) => (
                      <li key={idx} className="px-4 py-3">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{ev.label}</p>
                            <p className="mt-1 text-sm text-gray-700">{ev.detail}</p>
                          </div>
                          <p className="whitespace-nowrap text-xs text-gray-500">
                            {formatDate(new Date(ev.t).toISOString())}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                  Steps
                </div>
                {steps.length === 0 ? (
                  <div className="p-6 text-sm text-gray-500">No steps found</div>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {steps
                      .slice()
                      .sort((a, b) => a.stepOrder - b.stepOrder)
                      .map((s) => (
                        <li key={s.id} className="px-4 py-4 sm:px-6">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                Step {s.stepOrder}
                              </p>
                              <p className="mt-1 text-sm text-gray-700">
                                {s.instruction}
                              </p>
                            </div>
                            <span
                              className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                s.completed
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {s.completed ? 'Completed' : 'Pending'}
                            </span>
                          </div>
                        </li>
                      ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                  Help requests
                </div>
                {helpRequests.length === 0 ? (
                  <div className="p-6 text-sm text-gray-500">No help requests</div>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {helpRequests
                      .slice()
                      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .map((hr) => (
                        <li key={hr.id} className="px-4 py-4 sm:px-6">
                          <p className="text-sm font-medium text-gray-900">{hr.status}</p>
                          <p className="mt-1 text-sm text-gray-700">{hr.message}</p>
                          <p className="mt-2 text-xs text-gray-500">{formatDate(hr.createdAt)}</p>
                        </li>
                      ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
                  Feedback
                </div>
                {feedback.length === 0 ? (
                  <div className="p-6 text-sm text-gray-500">No feedback</div>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {feedback
                      .slice()
                      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .map((fb) => (
                        <li key={fb.id} className="px-4 py-4 sm:px-6">
                          <p className="text-sm font-medium text-gray-900">
                            Rating: {fb.rating}
                          </p>
                          {fb.comment && (
                            <p className="mt-1 text-sm text-gray-700">{fb.comment}</p>
                          )}
                          <p className="mt-2 text-xs text-gray-500">{formatDate(fb.createdAt)}</p>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

