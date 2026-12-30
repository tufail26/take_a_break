"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Calendar,
  Compass,
  Loader2,
  MessageCircle,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { formatDateRange } from "@/lib/utils";

interface JoinedCohort {
  id: string;
  title: string;
  locationLabel: string;
  imageUrl: string;
  tags: string[];
  travelStart: string;
  travelEnd: string;
  daysLeft: number;
  capacity: number;
  memberCount: number;
  role: string;
}

export default function MyCohortsPage() {
  const { status } = useSession();
  const [cohorts, setCohorts] = useState<JoinedCohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmLeaveId, setConfirmLeaveId] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (status !== "authenticated") {
      setLoading(false);
      return;
    }
    fetch("/api/my-cohorts")
      .then((r) => (r.ok ? r.json() : { cohorts: [] }))
      .then((data) => setCohorts(data.cohorts || []))
      .finally(() => setLoading(false));
  }, [status]);

  const handleLeave = async (cohortId: string) => {
    setLeaving(true);
    try {
      const res = await fetch(`/api/cohorts/${cohortId}/leave`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed");
      setCohorts((prev) => prev.filter((c) => c.id !== cohortId));
      setConfirmLeaveId(null);
      toast.success("Removed from cohort.");
    } catch {
      toast.error("Could not leave cohort.");
    } finally {
      setLeaving(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="container-page flex items-center justify-center py-24 text-sm text-ink-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading your cohorts...
      </div>
    );
  }

  if (status !== "authenticated") {
    return (
      <div className="container-page py-20">
        <div className="card-surface mx-auto max-w-lg p-10 text-center">
          <Users className="mx-auto h-10 w-10 text-brand-500" />
          <h1 className="mt-4 text-2xl font-bold text-ink-900 dark:text-slate-100">Your Cohorts</h1>
          <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
            Sign in to track your joined trips, manage spots, and chat with your travel crews.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login?callbackUrl=/my-cohorts" className="btn-primary">
              Log in
            </Link>
            <Link href="/explore" className="btn-secondary">
              Browse trips
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink-900 dark:text-slate-100">Your joined cohorts</h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
            Stay connected with your travel groups across devices.
          </p>
        </div>
        <Link href="/explore" className="btn-secondary">
          <Compass className="h-4 w-4" /> Find another cohort
        </Link>
      </div>

      {cohorts.length === 0 ? (
        <div className="card-surface mt-8 p-12 text-center">
          <Compass className="mx-auto h-10 w-10 text-brand-500" />
          <h2 className="mt-4 text-lg font-bold text-ink-900 dark:text-slate-100">
            You haven&apos;t joined any cohorts yet
          </h2>
          <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
            Explore curated destinations and join a small group that matches your vibe.
          </p>
          <Link href="/explore" className="btn-primary mt-5">
            Explore destinations
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cohorts.map((cohort) => (
            <article
              key={cohort.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
            >
              <img
                src={cohort.imageUrl}
                alt={cohort.title}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-ink-900 dark:text-slate-100">
                      {cohort.title}
                    </h2>
                    <p className="text-sm text-ink-500 dark:text-slate-400">
                      {cohort.locationLabel}
                    </p>
                  </div>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                    {cohort.role}
                  </span>
                </div>

                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-ink-600 dark:text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                  {formatDateRange(cohort.travelStart, cohort.travelEnd)}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cohort.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-xs font-semibold text-brand-700 dark:text-brand-400">
                  {cohort.memberCount}/{cohort.capacity} joined · {cohort.daysLeft} days left
                </p>

                <div className="mt-auto flex flex-wrap gap-2 border-t border-gray-100 pt-4 dark:border-slate-800">
                  <Link
                    href={`/cohorts/${cohort.id}`}
                    className="btn-primary flex-1 px-3 py-2 text-xs"
                  >
                    Insights
                  </Link>
                  <Link
                    href={`/cohorts/${cohort.id}/chat`}
                    className="btn-secondary flex-1 px-3 py-2 text-xs"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Chat
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmLeaveId(cohort.id)}
                    aria-label={`Leave ${cohort.title}`}
                    className="inline-flex items-center justify-center rounded-xl border border-red-200 px-3 py-2 text-red-600 transition hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Confirmation modal */}
      {confirmLeaveId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-modal-title"
        >
          <div className="card-surface w-full max-w-sm p-6">
            <h2 id="leave-modal-title" className="text-lg font-bold text-ink-900 dark:text-slate-100">
              Leave this cohort?
            </h2>
            <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
              Your spot will open up for another traveler. You can rejoin later if space remains.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmLeaveId(null)}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={leaving}
                onClick={() => handleLeave(confirmLeaveId)}
                className="btn-danger"
              >
                {leaving ? "Leaving..." : "Leave cohort"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
