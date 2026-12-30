import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { HeroCarousel } from "@/components/hero-carousel";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

const FALLBACK_DESTINATIONS = [
  {
    slug: "indonesia",
    name: "Bali, Indonesia",
    season: "Summer Season",
    startingPriceCents: 129900,
    baseMatchScore: 98,
    imageUrl: "/images/bali.jpg",
    tags: ["Beaches", "Hiking", "Nightlife"],
  },
  {
    slug: "greece",
    name: "Santorini, Greece",
    season: "Spring Season",
    startingPriceCents: 219900,
    baseMatchScore: 95,
    imageUrl: "/images/santoriniSailing.png",
    tags: ["Sightseeing", "Cuisine", "Culture"],
  },
  {
    slug: "japan",
    name: "Kyoto, Japan",
    season: "Autumn Season",
    startingPriceCents: 189900,
    baseMatchScore: 90,
    imageUrl: "/images/kyoto.png",
    tags: ["Temples", "Culture", "Food"],
  },
];

const BENEFITS = [
  {
    icon: Users,
    title: "Small curated cohorts",
    desc: "Travel in groups of 3 to 8 matched by pace, season, and shared interests.",
  },
  {
    icon: Wallet,
    title: "Split costs smarter",
    desc: "Unlock group villa rates, private transfers, and excursion perks together.",
  },
  {
    icon: MessageCircle,
    title: "Bond before takeoff",
    desc: "Coordinate flights, chat with members, and vote on itinerary polls in advance.",
  },
  {
    icon: ShieldCheck,
    title: "Verified traveler profiles",
    desc: "Private ID verification and 18+ checks help keep every cohort welcoming and safe.",
  },
];

export default async function HomePage() {
  const session = await auth();
  const isLoggedIn = Boolean(session?.user);

  let featured = FALLBACK_DESTINATIONS;
  try {
    const dbDestinations = await prisma.destination.findMany({
      orderBy: { baseMatchScore: "desc" },
      take: 3,
      select: {
        slug: true,
        name: true,
        season: true,
        startingPriceCents: true,
        baseMatchScore: true,
        imageUrl: true,
        tags: true,
      },
    });
    if (dbDestinations.length > 0) featured = dbDestinations;
  } catch {
    // Gracefully show preview cards before DB is initialized
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-white to-[#f9fafb] dark:from-brand-900/25 dark:via-slate-950 dark:to-slate-950">
        <div className="container-page grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" />
              Group travel, rebuilt for solo explorers
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-ink-900 dark:text-slate-100 sm:text-5xl">
              Find travel buddies.{" "}
              <span className="text-brand-500 dark:text-brand-400">Travel cheaper together.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-500 dark:text-slate-400 sm:text-lg">
              Browse open destinations without signing up, compare small travel
              cohorts, meet future trip mates in group chat, and lock in group
              perks before departure.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/explore" className="btn-primary px-6 py-3 text-base">
                Explore destinations
                <ArrowRight className="h-4 w-4" />
              </Link>
              {isLoggedIn ? (
                <Link href="/my-cohorts" className="btn-secondary px-6 py-3 text-base">
                  Your cohorts
                </Link>
              ) : (
                <Link href="/signup" className="btn-secondary px-6 py-3 text-base">
                  Create free account
                </Link>
              )}
            </div>
            {!isLoggedIn && (
              <p className="mt-4 text-xs text-ink-400">
                By joining Take a Break you agree to our{" "}
                <Link href="/terms" className="underline hover:text-brand-600">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="underline hover:text-brand-600">
                  Privacy Policy
                </Link>
                .
              </p>
            )}
          </div>

          <HeroCarousel />
        </div>
      </section>

      {/* Value Props */}
      <section className="container-page py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="card-surface p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-ink-900 dark:text-slate-100">
                  {b.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500 dark:text-slate-400">
                  {b.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="container-page pb-20 pt-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-ink-900 dark:text-slate-100 sm:text-3xl">
              Popular destinations
            </h2>
            <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
              Public browsing is open — jump into any destination to inspect active cohorts.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            View all destinations
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {featured.map((dest) => (
            <Link
              key={dest.slug}
              href={`/destinations/${dest.slug}`}
              className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={dest.imageUrl}
                  alt={dest.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-brand-700 shadow-sm dark:bg-slate-900/90 dark:text-brand-300">
                  {dest.baseMatchScore}% Match
                </span>
                <div className="absolute bottom-3 left-4 right-4">
                  <p className="text-lg font-bold text-white">{dest.name}</p>
                  <p className="text-xs font-medium text-brand-200">
                    {dest.season}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="flex flex-wrap gap-1.5">
                  {dest.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="text-base font-bold text-brand-600 dark:text-brand-400">
                  {formatCurrency(dest.startingPriceCents)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
