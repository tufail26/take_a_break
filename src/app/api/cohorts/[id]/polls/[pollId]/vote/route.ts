import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { votePollSchema } from "@/lib/validators";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string; pollId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, pollId } = await context.params;
  const cohort = await prisma.cohort.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { id: true },
  });
  if (!cohort) {
    return NextResponse.json({ error: "Cohort not found" }, { status: 404 });
  }

  const membership = await prisma.cohortMember.findUnique({
    where: {
      cohortId_userId: { cohortId: cohort.id, userId: session.user.id },
    },
  });
  if (!membership) {
    return NextResponse.json(
      { error: "Join this cohort to vote." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = votePollSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid option" }, { status: 400 });
  }

  const option = await prisma.pollOption.findFirst({
    where: {
      id: parsed.data.optionId,
      pollId,
      poll: { cohortId: cohort.id },
    },
  });
  if (!option) {
    return NextResponse.json({ error: "Option not found" }, { status: 404 });
  }

  await prisma.pollVote.upsert({
    where: { pollId_userId: { pollId, userId: session.user.id } },
    update: { optionId: option.id },
    create: { pollId, optionId: option.id, userId: session.user.id },
  });

  return NextResponse.json({ votedOptionId: option.id });
}