"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  ChevronRight,
  Compass,
  HelpCircle,
  Loader2,
  LogOut,
  Luggage,
  Settings,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { UserAvatar } from "@/components/avatar";

interface ProfileData {
  id: string;
  name: string;
  email: string;
  image: string | null;
  bio: string | null;
  homeCity: string | null;
  country: string | null;
  interests: string[];
  kycStatus: string;
  _count: { cohortMemberships: number; wishlists: number };
}

const KYC_BADGE_MAP: Record<string, { label: string; style: string }> = {
  VERIFIED: { label: "Verified", style: "bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-300" },
  PENDING: { label: "Verification Pending", style: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300" },
  REJECTED: { label: "Verification Needed", style: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300" },
  NOT_STARTED: { label: "Unverified", style: "bg-gray-100 text-ink-700 dark:bg-slate-800 dark:text-slate-300" },
};

export default function ProfilePage() {
  const { status } = useSession();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated") {
      setLoading(false);
      return;
    }
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) setProfile(data.user);
      })
      .finally(() => setLoading(false));
  }, [status]);

  if (status === "loading" || loading) {
    return (
      <div className="container-page flex items-center justify-center py-24 text-sm text-ink-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading profile...
      </div>
    );
  }

  if (status !== "authenticated" || !profile) {
    return (
      <div className="container-page py-20">
        <div className="card-surface mx-auto max-w-lg p-10 text-center">
          <User className="mx-auto h-10 w-10 text-brand-500" />
          <h1 className="mt-4 text-2xl font-bold text-ink-900 dark:text-slate-100">Your Profile</h1>
          <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
            Log in to edit your profile, customize travel interests, and track verification.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login?callbackUrl=/profile" className="btn-primary">
              Log in
            </Link>
            <Link href="/signup" className="btn-secondary">
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const badge = KYC_BADGE_MAP[profile.kycStatus] ?? KYC_BADGE_MAP.NOT_STARTED;

  return (
    <div className="container-page max-w-4xl py-8">
      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <UserAvatar name={profile.name} image={profile.image} size="xl" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-2xl font-bold text-ink-900 dark:text-slate-100">{profile.name}</h1>
              <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${badge.style}`}>
                {badge.label}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-ink-500 dark:text-slate-400">{profile.email}</p>
            {(profile.homeCity || profile.country) && (
              <p className="mt-1 text-xs font-medium text-ink-600 dark:text-slate-300">
                {[profile.homeCity, profile.country].filter(Boolean).join(", ")}
              </p>
            )}
            {profile.bio && (
              <p className="mt-2 max-w-xl text-sm text-ink-700 dark:text-slate-300">{profile.bio}</p>
            )}
          </div>
          <Link href="/settings" className="btn-secondary">
            <Settings className="h-4 w-4" /> Edit profile
          </Link>
        </div>

        {/* Interests */}
        <div className="mt-6 border-t border-gray-100 pt-5 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-slate-400">
              Travel interests
            </p>
            <Link href="/settings" className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
              Update interests
            </Link>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {profile.interests.length === 0 ? (
              <span className="text-sm text-ink-400 dark:text-slate-500">
                No interests selected yet — add some to personalize match scores.
              </span>
            ) : (
              profile.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                >
                  {interest}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Action cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          href="/my-cohorts"
          className="card-surface flex items-center gap-4 p-5 transition hover:border-brand-300 dark:hover:border-brand-500/50"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <Luggage className="h-6 w-6" />
          </span>
          <div className="flex-1">
            <p className="font-bold text-ink-900 dark:text-slate-100">Your Cohorts</p>
            <p className="text-xs text-ink-500 dark:text-slate-400">
              {profile._count.cohortMemberships} active group trip
              {profile._count.cohortMemberships === 1 ? "" : "s"}
            </p>
          </div>
          <ChevronRight className="h-5 w-5 text-ink-400" />
        </Link>

        <Link
          href="/wishlist"
          className="card-surface flex items-center gap-4 p-5 transition hover:border-brand-300 dark:hover:border-brand-500/50"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <Users className="h-6 w-6" />
          </span>
          <div className="flex-1">
            <p className="font-bold text-ink-900 dark:text-slate-100">Saved Wishlist</p>
            <p className="text-xs text-ink-500 dark:text-slate-400">
              {profile._count.wishlists} saved item
              {profile._count.wishlists === 1 ? "" : "s"}
            </p>
          </div>
          <ChevronRight className="h-5 w-5 text-ink-400" />
        </Link>
      </div>

      {/* Settings rows */}
      <div className="card-surface mt-6 divide-y divide-gray-100 dark:divide-slate-800">
        <Link href={`/users/${profile.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 dark:hover:bg-slate-800/60">
          <span className="flex items-center gap-3 text-sm font-medium text-ink-800 dark:text-slate-200">
            <Compass className="h-4 w-4 text-brand-600 dark:text-brand-400" /> View public traveler profile
          </span>
          <ChevronRight className="h-4 w-4 text-ink-400" />
        </Link>
        <Link href="/settings" className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 dark:hover:bg-slate-800/60">
          <span className="flex items-center gap-3 text-sm font-medium text-ink-800 dark:text-slate-200">
            <Settings className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Account settings &amp; interests
          </span>
          <ChevronRight className="h-4 w-4 text-ink-400" />
        </Link>
        <Link href="/onboarding/verification" className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 dark:hover:bg-slate-800/60">
          <span className="flex items-center gap-3 text-sm font-medium text-ink-800 dark:text-slate-200">
            <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Identity verification
          </span>
          <ChevronRight className="h-4 w-4 text-ink-400" />
        </Link>
        <Link href="/privacy" className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 dark:hover:bg-slate-800/60">
          <span className="flex items-center gap-3 text-sm font-medium text-ink-800 dark:text-slate-200">
            <HelpCircle className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Help, privacy &amp; terms
          </span>
          <ChevronRight className="h-4 w-4 text-ink-400" />
        </Link>
      </div>

      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="btn-secondary mt-6 w-full border-red-200 text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
      >
        <LogOut className="h-4 w-4" /> Log out
      </button>
    </div>
  );
}
