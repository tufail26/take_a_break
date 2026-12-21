import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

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
              slug: true,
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

  if (!user) {
    return NextResponse.json({ error: "Traveler not found" }, { status: 404 });
  }

  return NextResponse.json({
    traveler: {
      id: user.id,
      name: user.name,
      image: user.image,
      bio: user.bio,
      homeCity: user.homeCity,
      country: user.country,
      interests: user.interests,
      isVerified: user.kycStatus === "VERIFIED",
      joinedYear: user.createdAt.getUTCFullYear(),
      cohorts: user.cohortMemberships.map((m) => ({
        ...m.cohort,
        role: m.role,
      })),
    },
  });
}
