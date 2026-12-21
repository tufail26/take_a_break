import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDestinationBySlugWithCohorts } from "@/lib/queries";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  const { slug } = await context.params;
  const destination = await getDestinationBySlugWithCohorts(
    slug,
    session?.user?.id
  );

  if (!destination) {
    return NextResponse.json(
      { error: "Destination not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ destination });
}
