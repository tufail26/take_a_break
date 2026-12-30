import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createPollSchema } from "@/lib/validators";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const { id } = await context.params;
  const cohort = await prisma.cohort.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { id: true },
  });
  if (!cohort) {
    return NextResponse.json({ error: "Cohort not found" }, { status: 404 });
  }

  const polls = await prisma.poll.findMany({
    where: { cohortId: cohort.id },
    orderBy: { createdAt: "desc" },
    include: {
      options: {
        include: {
          votes: { select: { userId: true } },
        },
      },
    },
  });

  return NextResponse.json({
    polls: polls.map((p) => {
      const totalVotes = p.options.reduce((sum, o) => sum + o.votes.length, 0);
      const userVotedOptionId = session?.user?.id
        ? p.options.find((o) =>
            o.votes.some((v) => v.userId === session.user.id)
          )?.id ?? null
        : null;
      return {
        id: p.id,
        question: p.question,
        createdAt: p.createdAt.toISOString(),
        totalVotes,
        userVotedOptionId,
        options: p.options.map((o) => ({
          id: o.id,
          label: o.label,
          votes: o.votes.length,
        })),
      };
    }),
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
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
      { error: "Join this cohort to create a poll." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = createPollSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid poll" },
      { status: 400 }
    );
  }

  const poll = await prisma.poll.create({
    data: {
      cohortId: cohort.id,
      question: parsed.data.question,
      options: {
        create: parsed.data.options.map((label) => ({ label })),
      },
    },
    include: { options: true },
  });

  return NextResponse.json(
    {
      poll: {
        id: poll.id,
        question: poll.question,
        createdAt: poll.createdAt.toISOString(),
        totalVotes: 0,
        userVotedOptionId: null,
        options: poll.options.map((o) => ({ id: o.id, label: o.label, votes: 0 })),
      },
    },
    { status: 201 }
  );
}
