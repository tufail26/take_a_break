import { prisma } from "./prisma";
import { computeMatchScore, getDaysLeft } from "./utils";

export interface DestinationFilters {
  q?: string;
  weather?: string;
  maxGroup?: number;
  continents?: string[];
  timeZones?: string[];
  sort?: "match" | "price-asc" | "price-desc" | "group-asc";
}

export async function getDestinationsWithMeta(
  filters: DestinationFilters,
  userId?: string | null,
  userInterests: string[] = []
) {
  const where: Record<string, unknown> = {};

  if (filters.q?.trim()) {
    const query = filters.q.trim();
    where.OR = [
      { name: { contains: query, mode: "insensitive" } },
      { country: { contains: query, mode: "insensitive" } },
      { continent: { contains: query, mode: "insensitive" } },
      { tags: { hasSome: [query] } },
    ];
  }

  if (filters.weather?.trim()) {
    where.weather = { equals: filters.weather.trim(), mode: "insensitive" };
  }

  if (filters.maxGroup && Number.isFinite(filters.maxGroup)) {
    where.groupMax = { lte: filters.maxGroup };
  }

  if (filters.continents && filters.continents.length > 0) {
    where.continent = { in: filters.continents };
  }

  if (filters.timeZones && filters.timeZones.length > 0) {
    where.timeZone = { in: filters.timeZones };
  }

  const [destinations, wishlistRows] = await Promise.all([
    prisma.destination.findMany({
      where,
      include: {
        _count: { select: { cohorts: true } },
      },
    }),
    userId
      ? prisma.wishlistItem.findMany({
          where: { userId, targetType: "DESTINATION" },
          select: { targetId: true },
        })
      : Promise.resolve([]),
  ]);

  const savedSet = new Set(wishlistRows.map((w) => w.targetId));

  let enriched = destinations.map((d) => ({
    id: d.id,
    slug: d.slug,
    name: d.name,
    country: d.country,
    countryCode: d.countryCode,
    continent: d.continent,
    season: d.season,
    weather: d.weather,
    timeZone: d.timeZone,
    startingPriceCents: d.startingPriceCents,
    currency: d.currency,
    groupMax: d.groupMax,
    tags: d.tags,
    description: d.description,
    imageUrl: d.imageUrl,
    cohortCount: d._count.cohorts,
    matchScore: computeMatchScore(d.baseMatchScore, d.tags, userInterests),
    isSaved: savedSet.has(d.id),
  }));

  // Also match case-insensitively on tags if search term didn't hit exact casing
  if (filters.q?.trim()) {
    const lowerQ = filters.q.trim().toLowerCase();
    const allIds = new Set(enriched.map((item) => item.id));
    if (enriched.length === 0) {
      const fallback = await prisma.destination.findMany({
        include: { _count: { select: { cohorts: true } } },
      });
      enriched = fallback
        .filter(
          (d) =>
            !allIds.has(d.id) &&
            (d.name.toLowerCase().includes(lowerQ) ||
              d.country.toLowerCase().includes(lowerQ) ||
              d.tags.some((t) => t.toLowerCase().includes(lowerQ)))
        )
        .filter((d) =>
          filters.weather
            ? d.weather.toLowerCase() === filters.weather.toLowerCase()
            : true
        )
        .filter((d) => (filters.maxGroup ? d.groupMax <= filters.maxGroup : true))
        .filter((d) =>
          filters.continents?.length ? filters.continents.includes(d.continent) : true
        )
        .filter((d) =>
          filters.timeZones?.length ? filters.timeZones.includes(d.timeZone) : true
        )
        .map((d) => ({
          id: d.id,
          slug: d.slug,
          name: d.name,
          country: d.country,
          countryCode: d.countryCode,
          continent: d.continent,
          season: d.season,
          weather: d.weather,
          timeZone: d.timeZone,
          startingPriceCents: d.startingPriceCents,
          currency: d.currency,
          groupMax: d.groupMax,
          tags: d.tags,
          description: d.description,
          imageUrl: d.imageUrl,
          cohortCount: d._count.cohorts,
          matchScore: computeMatchScore(d.baseMatchScore, d.tags, userInterests),
          isSaved: savedSet.has(d.id),
        }));
    }
  }

  switch (filters.sort) {
    case "price-asc":
      enriched.sort((a, b) => a.startingPriceCents - b.startingPriceCents);
      break;
    case "price-desc":
      enriched.sort((a, b) => b.startingPriceCents - a.startingPriceCents);
      break;
    case "group-asc":
      enriched.sort((a, b) => a.groupMax - b.groupMax);
      break;
    case "match":
    default:
      enriched.sort((a, b) => b.matchScore - a.matchScore);
      break;
  }

  return enriched;
}

export async function getDestinationBySlugWithCohorts(
  slug: string,
  userId?: string | null
) {
  const destination = await prisma.destination.findUnique({
    where: { slug },
    include: {
      cohorts: {
        orderBy: { travelStart: "asc" },
        include: {
          _count: { select: { members: true } },
          members: userId
            ? {
                where: { userId },
                select: { id: true },
              }
            : false,
        },
      },
    },
  });

  if (!destination) return null;

  const savedRows = userId
    ? await prisma.wishlistItem.findMany({
        where: { userId },
        select: { targetType: true, targetId: true },
      })
    : [];

  const savedDestinationIds = new Set(
    savedRows.filter((w) => w.targetType === "DESTINATION").map((w) => w.targetId)
  );
  const savedCohortIds = new Set(
    savedRows.filter((w) => w.targetType === "COHORT").map((w) => w.targetId)
  );

  return {
    ...destination,
    isSaved: savedDestinationIds.has(destination.id),
    cohorts: destination.cohorts.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      locationLabel: c.locationLabel,
      description: c.description,
      imageUrl: c.imageUrl,
      travelStart: c.travelStart.toISOString(),
      travelEnd: c.travelEnd.toISOString(),
      signupCutoff: c.signupCutoff.toISOString(),
      daysLeft: getDaysLeft(c.signupCutoff),
      capacity: c.capacity,
      memberCount: c._count.members,
      priceCents: c.priceCents,
      currency: c.currency,
      offerText: c.offerText,
      tags: c.tags,
      isJoined: Array.isArray(c.members) && c.members.length > 0,
      isSaved: savedCohortIds.has(c.id),
    })),
  };
}

export async function getCohortDetail(idOrSlug: string, userId?: string | null) {
  const cohort = await prisma.cohort.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: {
      destination: true,
      itinerary: { orderBy: { dayNumber: "asc" } },
      members: {
        orderBy: { joinedAt: "asc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              homeCity: true,
              country: true,
              interests: true,
              bio: true,
            },
          },
        },
      },
      _count: { select: { messages: true, polls: true } },
    },
  });

  if (!cohort) return null;

  const isSaved = userId
    ? Boolean(
        await prisma.wishlistItem.findUnique({
          where: {
            userId_targetType_targetId: {
              userId,
              targetType: "COHORT",
              targetId: cohort.id,
            },
          },
        })
      )
    : false;

  const isJoined = userId
    ? cohort.members.some((m) => m.userId === userId)
    : false;

  return {
    id: cohort.id,
    slug: cohort.slug,
    title: cohort.title,
    locationLabel: cohort.locationLabel,
    description: cohort.description,
    imageUrl: cohort.imageUrl,
    travelStart: cohort.travelStart.toISOString(),
    travelEnd: cohort.travelEnd.toISOString(),
    signupCutoff: cohort.signupCutoff.toISOString(),
    daysLeft: getDaysLeft(cohort.signupCutoff),
    capacity: cohort.capacity,
    memberCount: cohort.members.length,
    priceCents: cohort.priceCents,
    currency: cohort.currency,
    offerText: cohort.offerText,
    tags: cohort.tags,
    sharedInterests: cohort.sharedInterests,
    perks: cohort.perks,
    destination: {
      id: cohort.destination.id,
      slug: cohort.destination.slug,
      name: cohort.destination.name,
      country: cohort.destination.country,
    },
    itinerary: cohort.itinerary,
    members: cohort.members.map((m) => ({
      id: m.user.id,
      name: m.user.name,
      image: m.user.image,
      homeCity: m.user.homeCity,
      country: m.user.country,
      interests: m.user.interests,
      bio: m.user.bio,
      role: m.role,
      joinedAt: m.joinedAt.toISOString(),
    })),
    messageCount: cohort._count.messages,
    pollCount: cohort._count.polls,
    isJoined,
    isSaved,
  };
}
