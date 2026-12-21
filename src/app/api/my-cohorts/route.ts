import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDaysLeft } from "@/lib/utils";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const memberships = await prisma.cohortMember.findMany({
    where: { userId: session.user.id },
    orderBy: { cohort: { travelStart: "asc" } },
    include: {
      cohort: {
        include: {
          destination: { select: { slug: true, name: true, country: true } },
          _count: { select: { members: true } },
        },
      },
    },
  });

  return NextResponse.json({
    cohorts: memberships.map((m) => ({
      id: m.cohort.id,
      slug: m.cohort.slug,
      title: m.cohort.title,
      locationLabel: m.cohort.locationLabel,
      imageUrl: m.cohort.imageUrl,
      tags: m.cohort.tags,
      travelStart: m.cohort.travelStart.toISOString(),
      travelEnd: m.cohort.travelEnd.toISOString(),
      daysLeft: getDaysLeft(m.cohort.signupCutoff),
      capacity: m.cohort.capacity,
      memberCount: m.cohort._count.members,
      priceCents: m.cohort.priceCents,
      currency: m.cohort.currency,
      role: m.role,
      destination: m.cohort.destination,
    })),
  });
}
