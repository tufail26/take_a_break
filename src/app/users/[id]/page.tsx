import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, CheckCircle2, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateRange } from "@/lib/utils";
import { UserAvatar } from "@/components/avatar";

export const dynamic = "force-dynamic";

export default async function PublicTravelerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      image: true,
      bio: true,
      homeCity: true,
      country: true,
      interests: true,
      kycStatus: true,
      createdAt: true,
      cohortMemberships: {
        orderBy: { joinedAt: "desc" },
        include: {
          cohort: {
            select: {
              id: true,
              title: true,
              locationLabel: true,
              imageUrl: true,
              travelStart: true,
              travelEnd: true,
            },
          },
        },
      },
    },
  });

  if (!user) notFound();

  const location = [user.homeCity, user.country].filter(Boolean).join(", ");

  return (
    <div className="container-page max-w-4xl py-8">
      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <UserAvatar name={user.name} image={user.image} size="xl" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-2xl font-bold text-ink-900 dark:text-slate-100">{user.name}</h1>
              {user.kycStatus === "VERIFIED" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verified traveler
                </span>
              )}
            </div>
            {location && (
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-ink-500 dark:text-slate-400">
                <MapPin className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                {location}
              </p>
            )}
            <p className="mt-1 text-xs text-ink-400 dark:text-slate-500">
              Take a Break member since {user.createdAt.getUTCFullYear()}
            </p>
            {user.bio && (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-700 dark:text-slate-300">
                {user.bio}
              </p>
            )}
          </div>
        </div>

        {user.interests.length > 0 && (
          <div className="mt-6 border-t border-gray-100 pt-5 dark:border-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-slate-400">
              Travel interests
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {user.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <section className="mt-8">
        <h2 className="text-xl font-bold text-ink-900 dark:text-slate-100">
          Joined cohorts ({user.cohortMemberships.length})
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {user.cohortMemberships.map(({ cohort, role }) => (
            <Link
              key={cohort.id}
              href={`/cohorts/${cohort.id}`}
              className="card-surface flex items-center gap-4 p-3.5 transition hover:border-brand-300 dark:hover:border-brand-500/50"
            >
              <img
                src={cohort.imageUrl}
                alt={cohort.title}
                className="h-20 w-24 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink-900 dark:text-slate-100">
                  {cohort.title}
                </p>
                <p className="truncate text-xs text-ink-500 dark:text-slate-400">
                  {cohort.locationLabel} · {role}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-ink-500 dark:text-slate-400">
                  <Calendar className="h-3 w-3 text-brand-600 dark:text-brand-400" />
                  {formatDateRange(cohort.travelStart, cohort.travelEnd)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
