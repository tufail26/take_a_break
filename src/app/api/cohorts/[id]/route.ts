import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getCohortDetail } from "@/lib/queries";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const { id } = await context.params;
  const cohort = await getCohortDetail(id, session?.user?.id);

  if (!cohort) {
    return NextResponse.json({ error: "Cohort not found" }, { status: 404 });
  }

  return NextResponse.json({ cohort });
}
