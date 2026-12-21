import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const cohort = await tx.cohort.findFirst({
        where: { OR: [{ id }, { slug: id }] },
        include: { _count: { select: { members: true } } },
      });

      if (!cohort) {
        return { error: "Cohort not found", status: 404 as const };
      }

      // Lock cohort row to prevent concurrent overbooking
      await tx.$queryRaw`SELECT id FROM "Cohort" WHERE id = ${cohort.id} FOR UPDATE`;

      const existing = await tx.cohortMember.findUnique({
        where: {
          cohortId_userId: { cohortId: cohort.id, userId: session.user.id },
        },
      });

      const currentCount = await tx.cohortMember.count({
        where: { cohortId: cohort.id },
      });

      if (existing) {
        return {
          alreadyJoined: true,
          memberCount: currentCount,
          capacity: cohort.capacity,
          cohortTitle: cohort.title,
        };
      }

      if (currentCount >= cohort.capacity) {
        return { error: "This cohort is already full.", status: 409 as const };
      }

      await tx.cohortMember.create({
        data: {
          cohortId: cohort.id,
          userId: session.user.id,
          role: "MEMBER",
        },
      });

      await tx.notification.create({
        data: {
          userId: session.user.id,
          title: `Joined ${cohort.title}`,
          message: "Say hi to your new travel buddies in Group Chat and vote in the trip poll.",
          href: `/cohorts/${cohort.id}/chat`,
        },
      });

      return {
        joined: true,
        memberCount: currentCount + 1,
        capacity: cohort.capacity,
        cohortTitle: cohort.title,
      };
    });

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Join cohort error:", error);
    return NextResponse.json(
      { error: "Could not join cohort right now." },
      { status: 500 }
    );
  }
}
