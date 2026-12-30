"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Calendar, Heart, Loader2 } from "lucide-react";
import { formatCurrency, formatDateRange } from "@/lib/utils";
import { WishlistButton } from "@/components/wishlist-button";

interface SavedDestination {
  id: string;
  slug: string;
  name: string;
  country: string;
  season: string;
  startingPriceCents: number;
  currency: string;
  imageUrl: string;
  tags: string[];
  cohortCount: number;
}

interface SavedCohort {
  id: string;
  title: string;
  locationLabel: string;
  imageUrl: string;
  travelStart: string;
  travelEnd: string;
  daysLeft: number;
  capacity: number;
  memberCount: number;
  priceCents: number;
  currency: string;
  tags: string[];
}

export default function WishlistPage() {
  const { status } = useSession();
  const [destinations, setDestinations] = useState<SavedDestination[]>([]);
  const [cohorts, setCohorts] = useState<SavedCohort[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    if (status !== "authenticated") {
      setLoading(false);
      return;
    }
    fetch("/api/wishlist")
      .then((r) => (r.ok ? r.json() : { destinations: [], cohorts: [] }))
      .then((data) => {
        setDestinations(data.destinations || []);
        setCohorts(data.cohorts || []);
      })
      .finally(() => setLoading(false));
  }, [status]);

  if (status === "loading" || loading) {
    return (
      <div className="container-page flex items-center justify-center py-24 text-sm text-ink-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading wishlist...
      </div>
    );
  }

  if (status !== "authenticated") {
    return (
      <div className="container-page py-20">
        <div className="card-surface mx-auto max-w-lg p-10 text-center">
          <Heart className="mx-auto h-10 w-10 text-brand-500" />
          <h1 className="mt-4 text-2xl font-bold text-ink-900 dark:text-slate-100">Your Wishlist</h1>
          <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
            Sign in to save destinations and cohorts you want to revisit.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login?callbackUrl=/wishlist" className="btn-primary">
              Log in
            </Link>
            <Link href="/explore" className="btn-secondary">
              Explore trips
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isEmpty = destinations.length === 0 && cohorts.length === 0;

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-bold text-ink-900 dark:text-slate-100">Your wishlist</h1>
      <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
        Destinations and cohorts you&apos;ve bookmarked for later.
      </p>

      {isEmpty ? (
        <div className="card-surface mt-8 p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-brand-500" />
          <h2 className="mt-4 text-lg font-bold text-ink-900 dark:text-slate-100">
            Nothing saved yet
          </h2>
          <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
            Tap the heart icon on any destination or cohort to bookmark it here.
          </p>
          <Link href="/explore" className="btn-primary mt-5">
            Explore destinations
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {destinations.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-ink-900 dark:text-slate-100">
                Saved destinations ({destinations.length})
              </h2>
              <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {destinations.map((dest) => (
                  <article
                    key={dest.id}
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
                  >
                    <div className="relative aspect-[4/3]">
                      <img
                        src={dest.imageUrl}
                        alt={dest.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute right-3 top-3">
                        <WishlistButton
                          targetType="DESTINATION"
                          targetId={dest.id}
                          initialSaved
                          onChange={(saved) => {
                            if (!saved) {
                              setDestinations((prev) =>
                                prev.filter((d) => d.id !== dest.id)
                              );
                            }
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4">
                      <div>
                        <h3 className="font-bold text-ink-900 dark:text-slate-100">{dest.name}</h3>
                        <p className="text-xs text-ink-500 dark:text-slate-400">
                          {dest.season} · From{" "}
                          {formatCurrency(dest.startingPriceCents, dest.currency)}
                        </p>
                      </div>
                      <Link
                        href={`/destinations/${dest.slug}`}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        View
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {cohorts.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-ink-900 dark:text-slate-100">
                Saved cohorts ({cohorts.length})
              </h2>
              <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {cohorts.map((c) => (
                  <article
                    key={c.id}
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
                  >
                    <div className="relative aspect-[16/10]">
                      <img
                        src={c.imageUrl}
                        alt={c.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute right-3 top-3">
                        <WishlistButton
                          targetType="COHORT"
                          targetId={c.id}
                          initialSaved
                          onChange={(saved) => {
                            if (!saved) {
                              setCohorts((prev) =>
                                prev.filter((item) => item.id !== c.id)
                              );
                            }
                          }}
                        />
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-ink-900 dark:text-slate-100">{c.title}</h3>
                      <p className="mt-0.5 text-xs text-ink-500 dark:text-slate-400">
                        {c.locationLabel}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-600 dark:text-slate-300">
                        <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                        {formatDateRange(c.travelStart, c.travelEnd)}
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="font-bold text-brand-600 dark:text-brand-400">
                          {formatCurrency(c.priceCents, c.currency)}
                        </span>
                        <Link
                          href={`/cohorts/${c.id}`}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          Insights
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
