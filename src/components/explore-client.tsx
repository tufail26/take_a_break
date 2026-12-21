"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Clock,
  Globe,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import {
  CONTINENT_OPTIONS,
  GROUP_SIZE_OPTIONS,
  TIME_ZONE_OPTIONS,
  WEATHER_OPTIONS,
} from "@/lib/constants";
import { cn, formatCurrency } from "@/lib/utils";
import { WishlistButton } from "./wishlist-button";

export interface ExploreDestination {
  id: string;
  slug: string;
  name: string;
  country: string;
  countryCode: string;
  continent: string;
  season: string;
  weather: string;
  timeZone: string;
  startingPriceCents: number;
  currency: string;
  groupMax: number;
  tags: string[];
  description: string;
  imageUrl: string;
  cohortCount: number;
  matchScore: number;
  isSaved: boolean;
}

interface ExploreClientProps {
  initialDestinations: ExploreDestination[];
  dbUnavailable?: boolean;
}

export function ExploreClient({
  initialDestinations,
  dbUnavailable = false,
}: ExploreClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [destinations, setDestinations] = useState(initialDestinations);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [weather, setWeather] = useState(searchParams.get("weather") || "");
  const [maxGroup, setMaxGroup] = useState(searchParams.get("maxGroup") || "");
  const [continents, setContinents] = useState<string[]>(
    searchParams.getAll("continent")
  );
  const [timeZones, setTimeZones] = useState<string[]>(
    searchParams.getAll("timeZone")
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "match");

  const buildQueryString = () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (weather) params.set("weather", weather);
    if (maxGroup) params.set("maxGroup", maxGroup);
    continents.forEach((c) => params.append("continent", c));
    timeZones.forEach((tz) => params.append("timeZone", tz));
    if (sort && sort !== "match") params.set("sort", sort);
    return params.toString();
  };

  useEffect(() => {
    if (dbUnavailable) return;
    const qs = buildQueryString();
    const timer = setTimeout(async () => {
      router.replace(qs ? `/explore?${qs}` : "/explore", { scroll: false });
      setLoading(true);
      try {
        const res = await fetch(`/api/destinations${qs ? `?${qs}` : ""}`);
        if (res.ok) {
          const data = await res.json();
          setDestinations(data.destinations || []);
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, weather, maxGroup, continents.join(","), timeZones.join(","), sort]);

  const toggleMulti = (
    list: string[],
    setter: (v: string[]) => void,
    value: string
  ) => {
    setter(
      list.includes(value) ? list.filter((i) => i !== value) : [...list, value]
    );
  };

  const resetFilters = () => {
    setQ("");
    setWeather("");
    setMaxGroup("");
    setContinents([]);
    setTimeZones([]);
    setSort("match");
  };

  const activeFilterCount =
    (weather ? 1 : 0) +
    (maxGroup ? 1 : 0) +
    continents.length +
    timeZones.length;

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-ink-900 dark:text-slate-100">Filters</h2>
        {(activeFilterCount > 0 || q) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        )}
      </div>

      <div>
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-slate-400">
          Weather
        </p>
        <div className="flex flex-wrap gap-2">
          {WEATHER_OPTIONS.map((opt) => {
            const active = weather === opt;
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={active}
                onClick={() => setWeather(active ? "" : opt)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  active
                    ? "bg-brand-500 text-white"
                    : "border border-gray-200 bg-white text-ink-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-400"
                )}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-slate-400">
          Max Group Size
        </p>
        <div className="flex flex-wrap gap-2">
          {GROUP_SIZE_OPTIONS.map((size) => {
            const val = String(size);
            const active = maxGroup === val;
            return (
              <button
                key={size}
                type="button"
                aria-pressed={active}
                onClick={() => setMaxGroup(active ? "" : val)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  active
                    ? "bg-brand-500 text-white"
                    : "border border-gray-200 bg-white text-ink-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-400"
                )}
              >
                ≤ {size}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-slate-400">
          Continents
        </p>
        <div className="flex flex-wrap gap-2">
          {CONTINENT_OPTIONS.map((opt) => {
            const active = continents.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={active}
                onClick={() => toggleMulti(continents, setContinents, opt)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  active
                    ? "bg-brand-500 text-white"
                    : "border border-gray-200 bg-white text-ink-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-400"
                )}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-slate-400">
          Time Zones
        </p>
        <div className="flex flex-wrap gap-2">
          {TIME_ZONE_OPTIONS.map((tz) => {
            const active = timeZones.includes(tz);
            return (
              <button
                key={tz}
                type="button"
                aria-pressed={active}
                onClick={() => toggleMulti(timeZones, setTimeZones, tz)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  active
                    ? "bg-brand-500 text-white"
                    : "border border-gray-200 bg-white text-ink-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-400"
                )}
              >
                {tz}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-page py-8">
      {/* Header + search */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink-900 dark:text-slate-100">
            Explore destinations
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
            Find your next destination and compare open small-group cohorts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search Bali, Japan, surfing..."
              aria-label="Search destinations"
              className="input-field pl-10"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort destinations"
            className="input-field w-auto"
          >
            <option value="match">Best match</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="group-asc">Smallest groups</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="btn-secondary lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
        </div>
      </div>

      {dbUnavailable && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          PostgreSQL is not connected yet. Start Postgres (`docker compose up -d`), run `npm run db:push && npm run db:seed`, then refresh this page to load destinations and cohorts.
        </div>
      )}

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {weather && (
            <button
              type="button"
              onClick={() => setWeather("")}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
            >
              Weather: {weather} <X className="h-3.5 w-3.5" />
            </button>
          )}
          {maxGroup && (
            <button
              type="button"
              onClick={() => setMaxGroup("")}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
            >
              Max group ≤ {maxGroup} <X className="h-3.5 w-3.5" />
            </button>
          )}
          {continents.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggleMulti(continents, setContinents, c)}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
            >
              {c} <X className="h-3.5 w-3.5" />
            </button>
          ))}
          {timeZones.map((tz) => (
            <button
              key={tz}
              type="button"
              onClick={() => toggleMulti(timeZones, setTimeZones, tz)}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
            >
              {tz} <X className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      )}

      {/* Layout: Sticky sidebar + Results Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="card-surface sticky top-24 p-5">{filterPanel}</div>
        </aside>

        <div>
          <div className="mb-4 flex items-center justify-between text-sm text-ink-500 dark:text-slate-400">
            <span>
              {loading
                ? "Updating results..."
                : `${destinations.length} destination${destinations.length === 1 ? "" : "s"} found`}
            </span>
          </div>

          {destinations.length === 0 ? (
            <div className="card-surface p-12 text-center">
              <p className="text-lg font-semibold text-ink-900 dark:text-slate-100">
                No matching destinations found
              </p>
              <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
                Try clearing a filter or broadening your search term.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="btn-primary mt-5"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {destinations.map((loc) => (
                <article
                  key={loc.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
                >
                  <Link
                    href={`/destinations/${loc.slug}`}
                    className="relative aspect-[4/3] overflow-hidden"
                  >
                    <img
                      src={loc.imageUrl}
                      alt={loc.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-brand-700 shadow-sm dark:bg-slate-900/90 dark:text-brand-300">
                      {loc.matchScore}% Match
                    </span>
                    <div className="absolute right-3 top-3">
                      <WishlistButton
                        targetType="DESTINATION"
                        targetId={loc.id}
                        initialSaved={loc.isSaved}
                      />
                    </div>
                    <div className="absolute bottom-3 left-4 right-4">
                      <h3 className="text-lg font-bold text-white">
                        {loc.name}
                      </h3>
                      <p className="text-xs font-medium text-brand-200">
                        {loc.season} · {loc.weather}
                      </p>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex flex-wrap gap-1.5">
                      {loc.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-ink-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Globe className="h-3.5 w-3.5" />
                        {loc.continent}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {loc.timeZone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        Up to {loc.groupMax}
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4 dark:border-slate-800">
                      <div>
                        <p className="text-[11px] text-ink-400 dark:text-slate-400">Starting from</p>
                        <p className="text-lg font-bold text-brand-600 dark:text-brand-400">
                          {formatCurrency(loc.startingPriceCents, loc.currency)}
                        </p>
                      </div>
                      <Link
                        href={`/destinations/${loc.slug}`}
                        className="btn-primary px-4 py-2 text-xs"
                      >
                        Check {loc.cohortCount} cohorts
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="h-full w-full max-w-xs overflow-y-auto bg-white p-6 shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1.5 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-primary mt-8 w-full"
            >
              Show {destinations.length} results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
