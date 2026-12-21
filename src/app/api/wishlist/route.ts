import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDaysLeft } from "@/lib/utils";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const destIds = items
    .filter((i) => i.targetType === "DESTINATION")
    .map((i) => i.targetId);
  const cohortIds = items
    .filter((i) => i.targetType === "COHORT")
    .map((i) => i.targetId);

  const [destinations, cohorts] = await Promise.all([
    destIds.length
      ? prisma.destination.findMany({
          where: { id: { in: destIds } },
          include: { _count: { select: { cohorts: true } } },
        })
      : Promise.resolve([]),
    cohortIds.length
      ? prisma.cohort.findMany({
          where: { id: { in: cohortIds } },
          include: { _count: { select: { members: true } } },
        })
      : Promise.resolve([]),
  ]);

  return NextResponse.json({
    destinations: destinations.map((d) => ({
      id: d.id,
      slug: d.slug,
      name: d.name,
      country: d.country,
      season: d.season,
      startingPriceCents: d.startingPriceCents,
      currency: d.currency,
      imageUrl: d.imageUrl,
      tags: d.tags,
      cohortCount: d._count.cohorts,
    })),
    cohorts: cohorts.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      locationLabel: c.locationLabel,
      imageUrl: c.imageUrl,
      travelStart: c.travelStart.toISOString(),
      travelEnd: c.travelEnd.toISOString(),
      daysLeft: getDaysLeft(c.signupCutoff),
      capacity: c.capacity,
      memberCount: c._count.members,
      priceCents: c.priceCents,
      currency: c.currency,
      tags: c.tags,
    })),
  });
}
