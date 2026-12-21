import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  Gift,
  HeartHandshake,
  MapPin,
  Route,
  Users,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getCohortDetail } from "@/lib/queries";
import { UserAvatar } from "@/components/avatar";
import { CohortJoinCard } from "@/components/cohort-join-card";

export const dynamic = "force-dynamic";

export default async function CohortDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const cohort = await getCohortDetail(id, session?.user?.id);

  if (!cohort) {
    notFound();
  }

  return (
    <div className="container-page py-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-ink-500 dark:text-slate-400">
        <Link href="/explore" className="hover:text-brand-600 dark:hover:text-brand-400">
          Explore
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link
          href={`/destinations/${cohort.destination.slug}`}
          className="hover:text-brand-600 dark:hover:text-brand-400"
        >
          {cohort.destination.name}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-ink-900 dark:text-slate-100">{cohort.title}</span>
      </nav>

      {/* Two-column layout */}
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl bg-white shadow-card dark:border dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
            <img
              src={cohort.imageUrl}
              alt={cohort.title}
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-300">
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 dark:bg-brand-500/15">
                  <MapPin className="h-3.5 w-3.5" />
                  {cohort.locationLabel}
                </span>
                {cohort.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-brand-200 px-2.5 py-0.5 dark:border-brand-500/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="mt-3 text-3xl font-extrabold text-ink-900 dark:text-slate-100">
                {cohort.title}
              </h1>
              <p className="mt-2 leading-relaxed text-ink-600 dark:text-slate-300">
                {cohort.description}
              </p>
            </div>
          </div>

          {/* Members */}
          <section className="card-surface p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-bold text-ink-900 dark:text-slate-100">
                <Users className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                Members ({cohort.members.length}/{cohort.capacity})
              </h2>
              <span className="text-xs text-ink-500 dark:text-slate-400">
                Click any traveler to view their public profile
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {cohort.members.map((member) => (
                <Link
                  key={member.id}
                  href={`/users/${member.id}`}
                  className="flex items-center gap-3 rounded-xl border border-brand-100 bg-brand-50/40 p-3.5 transition hover:border-brand-400 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-brand-400 dark:hover:bg-slate-800"
                >
                  <UserAvatar
                    name={member.name}
                    image={member.image}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-ink-900 dark:text-slate-100">
                        {member.name}
                      </p>
                      {member.role === "HOST" && (
                        <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          Host
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-ink-500 dark:text-slate-400">
                      {[member.homeCity, member.country].filter(Boolean).join(", ") ||
                        "Take a Break traveler"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Shared interests */}
          <section className="card-surface p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink-900 dark:text-slate-100">
              <HeartHandshake className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              Shared interests
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {cohort.sharedInterests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full bg-brand-50 px-3.5 py-1.5 text-sm font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                >
                  {interest}
                </span>
              ))}
            </div>
          </section>

          {/* Itinerary */}
          <section className="card-surface p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink-900 dark:text-slate-100">
              <Route className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              Sample itinerary
            </h2>
            <ol className="mt-4 space-y-4">
              {cohort.itinerary.map((day) => (
                <li
                  key={day.id}
                  className="flex gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-slate-800 dark:bg-slate-800/70"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-sm font-bold text-white">
                    D{day.dayNumber}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-ink-900 dark:text-slate-100">
                      Day {day.dayNumber}: {day.title}
                    </h3>
                    <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">
                      {day.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Perks */}
          <section className="card-surface p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink-900 dark:text-slate-100">
              <Gift className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              Included group perks
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {cohort.perks.map((perk) => (
                <li
                  key={perk}
                  className="flex items-center gap-2 rounded-xl bg-brand-50/50 px-3.5 py-2.5 text-sm font-medium text-brand-900 dark:bg-brand-500/15 dark:text-brand-200"
                >
                  <span className="h-2 w-2 rounded-full bg-brand-500" />
                  {perk}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Sticky action card */}
        <aside>
          <CohortJoinCard
            cohortId={cohort.id}
            title={cohort.title}
            priceCents={cohort.priceCents}
            currency={cohort.currency}
            travelStart={cohort.travelStart}
            travelEnd={cohort.travelEnd}
            daysLeft={cohort.daysLeft}
            offerText={cohort.offerText}
            initialJoined={cohort.isJoined}
            initialMemberCount={cohort.memberCount}
            capacity={cohort.capacity}
            initialSaved={cohort.isSaved}
            messageCount={cohort.messageCount}
          />
        </aside>
      </div>
    </div>
  );
}
