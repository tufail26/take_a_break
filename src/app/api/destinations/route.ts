import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDestinationsWithMeta } from "@/lib/queries";

export async function GET(req: Request) {
  const session = await auth();
  const { searchParams } = new URL(req.url);

  let userInterests: string[] = [];
  if (session?.user?.id) {
    const u = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { interests: true },
    });
    userInterests = u?.interests ?? [];
  }

  const maxGroupRaw = searchParams.get("maxGroup");
  const continents = searchParams.getAll("continent").filter(Boolean);
  const timeZones = searchParams.getAll("timeZone").filter(Boolean);
  const sortRaw = searchParams.get("sort");
  const sort =
    sortRaw === "price-asc" || sortRaw === "price-desc" || sortRaw === "group-asc"
      ? sortRaw
      : "match";

  const destinations = await getDestinationsWithMeta(
    {
      q: searchParams.get("q") || undefined,
      weather: searchParams.get("weather") || undefined,
      maxGroup: maxGroupRaw ? Number(maxGroupRaw) : undefined,
      continents,
      timeZones,
      sort,
    },
    session?.user?.id,
    userInterests
  );

  return NextResponse.json({ destinations });
}
