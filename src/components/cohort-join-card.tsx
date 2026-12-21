"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Calendar,
  Check,
  Loader2,
  MessageCircle,
  Share2,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { formatCurrency, formatDateRange } from "@/lib/utils";
import { WishlistButton } from "./wishlist-button";

interface CohortJoinCardProps {
  cohortId: string;
  title: string;
  priceCents: number;
  currency: string;
  travelStart: string;
  travelEnd: string;
  daysLeft: number;
  offerText: string | null;
  initialJoined: boolean;
  initialMemberCount: number;
  capacity: number;
  initialSaved: boolean;
  messageCount: number;
}

export function CohortJoinCard({
  cohortId,
  title,
  priceCents,
  currency,
  travelStart,
  travelEnd,
  daysLeft,
  offerText,
  initialJoined,
  initialMemberCount,
  capacity,
  initialSaved,
  messageCount,
}: CohortJoinCardProps) {
  const router = useRouter();
  const { status } = useSession();

  const [joined, setJoined] = useState(initialJoined);
  const [memberCount, setMemberCount] = useState(initialMemberCount);
  const [busy, setBusy] = useState(false);

  const spotsLeft = Math.max(0, capacity - memberCount);
  const fillPct = Math.min(100, Math.round((memberCount / capacity) * 100));

  const handleToggleJoin = async () => {
    if (status !== "authenticated") {
      toast.info("Sign in to join this cohort.");
      router.push(`/login?callbackUrl=${encodeURIComponent(`/cohorts/${cohortId}`)}`);
      return;
    }

    setBusy(true);
    try {
      const endpoint = joined
        ? `/api/cohorts/${cohortId}/leave`
        : `/api/cohorts/${cohortId}/join`;
      const res = await fetch(endpoint, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update cohort membership.");
        return;
      }
      setJoined(!joined);
      if (typeof data.memberCount === "number") {
        setMemberCount(data.memberCount);
      }
      toast.success(
        joined ? `You left ${title}.` : `Welcome to ${title}!`
      );
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      toast.success("Cohort link copied!");
    } else {
      toast.info(url);
    }
  };

  return (
    <div className="card-surface sticky top-24 p-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-ink-500 dark:text-slate-400">Estimated per traveler</p>
          <p className="text-3xl font-extrabold text-ink-900 dark:text-slate-100">
            {formatCurrency(priceCents, currency)}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <WishlistButton
            targetType="COHORT"
            targetId={cohortId}
            initialSaved={initialSaved}
          />
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share cohort link"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-ink-700 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {offerText && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
          <Sparkles className="h-4 w-4 shrink-0" />
          {offerText}
        </div>
      )}

      <div className="mt-5 space-y-3 rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/70">
        <div className="flex items-center gap-2 text-ink-700 dark:text-slate-200">
          <Calendar className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          <span>{formatDateRange(travelStart, travelEnd)}</span>
        </div>
        <div className="flex items-center justify-between text-ink-700 dark:text-slate-200">
          <span className="inline-flex items-center gap-2">
            <Users className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            {memberCount}/{capacity} joined
          </span>
          <span className="text-xs font-semibold text-brand-700 dark:text-brand-400">
            {spotsLeft === 0 ? "Full" : `${spotsLeft} spots left`}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${fillPct}%` }}
          />
        </div>
        <p className="text-xs text-ink-500 dark:text-slate-400">
          {daysLeft > 0
            ? `${daysLeft} days left to unlock group pricing`
            : "Signup cutoff passed"}
        </p>
      </div>

      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          disabled={busy || (!joined && spotsLeft === 0)}
          onClick={handleToggleJoin}
          className={
            joined
              ? "btn-secondary w-full py-3"
              : "btn-primary w-full py-3"
          }
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : joined ? (
            <Check className="h-4 w-4" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          {joined
            ? "Joined — Click to leave"
            : spotsLeft === 0
            ? "Cohort full"
            : "Join this cohort"}
        </button>

        <Link
          href={`/cohorts/${cohortId}/chat`}
          className="btn-ghost w-full border border-gray-200 py-3 font-semibold dark:border-slate-700"
        >
          <MessageCircle className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          Group chat &amp; polls ({messageCount})
        </Link>
      </div>

      <p className="mt-4 text-center text-xs text-ink-400 dark:text-slate-500">
        Free to join during trip planning. Payment is only collected after group confirmation.
      </p>
    </div>
  );
}
