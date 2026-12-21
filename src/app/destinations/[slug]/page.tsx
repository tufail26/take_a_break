import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, ChevronRight, Clock, Globe, Users } from "lucide-react";
import { auth } from "@/lib/auth";
import { getDestinationBySlugWithCohorts } from "@/lib/queries";
import { formatCurrency, formatDateRange } from "@/lib/utils";
import { WishlistButton } from "@/components/wishlist-button";

export const dynamic = "force-dynamic";

export default async function DestinationCohortsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  const destination = await getDestinationBySlugWithCohorts(
    slug,
    session?.user?.id
  );

  if (!destination) {
    notFound();
  }

  return (
    <div className="container-page py-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-sm text-ink-500 dark:text-slate-400">
        <Link href="/explore" className="hover:text-brand-600 dark:hover:text-brand-400">
          Explore
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-ink-900 dark:text-slate-100">{destination.name}</span>
      </nav>

      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-3xl bg-ink-900">
        <img
          src={destination.imageUrl}
          alt={destination.name}
          className="h-64 w-full object-cover opacity-80 sm:h-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute right-4 top-4">
          <WishlistButton
            targetType="DESTINATION"
            targetId={destination.id}
            initialSaved={destination.isSaved}
            showLabel
          />
        </div>
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <span className="inline-block rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold">
            {destination.season} · {destination.weather}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            {destination.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-200 sm:text-base">
            {destination.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-200 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4" /> {destination.continent}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {destination.timeZone}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" /> {destination.cohorts.length} active cohorts
            </span>
          </div>
        </div>
      </div>

      {/* Cohorts Grid */}
      <section className="mt-10">
        <h2 className="text-2xl font-bold text-ink-900 dark:text-slate-100">
          Discover cohorts in {destination.country}
        </h2>
        <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
          Pick a cohort to view itinerary details, meet current members, and save your spot.
        </p>

        {destination.cohorts.length === 0 ? (
          <div className="card-surface mt-6 p-12 text-center text-sm text-ink-500 dark:text-slate-400">
            No cohorts listed for {destination.country} yet. Check back soon!
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {destination.cohorts.map((cohort) => {
              const fillPct = Math.min(
                100,
                Math.round((cohort.memberCount / cohort.capacity) * 100)
              );
              const spotsLeft = Math.max(0, cohort.capacity - cohort.memberCount);
              return (
                <article
                  key={cohort.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
                >
                  <Link href={`/cohorts/${cohort.id}`} className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={cohort.imageUrl}
                      alt={cohort.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute right-3 top-3">
                      <WishlistButton
                        targetType="COHORT"
                        targetId={cohort.id}
                        initialSaved={cohort.isSaved}
                      />
                    </div>
                    {cohort.isJoined && (
                      <span className="absolute left-3 top-3 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white shadow">
                        Joined
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-bold text-ink-900 dark:text-slate-100">
                      {cohort.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-ink-500 dark:text-slate-400">
                      {cohort.locationLabel}
                    </p>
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

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-brand-700 dark:text-brand-400">
                          {cohort.memberCount}/{cohort.capacity} joined
                        </span>
                        <span className="text-ink-500 dark:text-slate-400">
                          {spotsLeft === 0
                            ? "Full"
                            : `${spotsLeft} spot${spotsLeft === 1 ? "" : "s"} left`}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-brand-500 transition-all"
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-ink-500 dark:text-slate-400">
                        {cohort.daysLeft > 0
                          ? `${cohort.daysLeft} days left to unlock travel`
                          : "Signup cutoff reached"}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4 dark:border-slate-800">
                      <span className="text-lg font-bold text-ink-900 dark:text-slate-100">
                        {formatCurrency(cohort.priceCents, cohort.currency)}
                      </span>
                      <Link
                        href={`/cohorts/${cohort.id}`}
                        className="btn-primary px-4 py-2 text-xs"
                      >
                        View insights
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
