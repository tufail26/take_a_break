import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDestinationsWithMeta } from "@/lib/queries";
import {
  ExploreClient,
  type ExploreDestination,
} from "@/components/explore-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Explore Destinations",
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const session = await auth();

  let initialDestinations: ExploreDestination[] = [];
  let dbUnavailable = false;

  try {
    let userInterests: string[] = [];
    if (session?.user?.id) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { interests: true },
      });
      userInterests = user?.interests ?? [];
    }

    const toArray = (val: string | string[] | undefined) =>
      Array.isArray(val) ? val : val ? [val] : [];

    const sortRaw = typeof params.sort === "string" ? params.sort : undefined;
    const sort =
      sortRaw === "price-asc" || sortRaw === "price-desc" || sortRaw === "group-asc"
        ? sortRaw
        : "match";

    initialDestinations = await getDestinationsWithMeta(
      {
        q: typeof params.q === "string" ? params.q : undefined,
        weather: typeof params.weather === "string" ? params.weather : undefined,
        maxGroup:
          typeof params.maxGroup === "string" ? Number(params.maxGroup) : undefined,
        continents: toArray(params.continent),
        timeZones: toArray(params.timeZone),
        sort,
      },
      session?.user?.id,
      userInterests
    );
  } catch {
    dbUnavailable = true;
  }

  return (
    <Suspense fallback={<div className="container-page py-20 text-center text-sm text-ink-500">Loading destinations...</div>}>
      <ExploreClient
        initialDestinations={initialDestinations}
        dbUnavailable={dbUnavailable}
      />
    </Suspense>
  );
}
