import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readPrivateKycFile } from "@/lib/storage";

export async function GET(
  req: Request,
  context: { params: Promise<{ submissionId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { submissionId } = await context.params;
  const kind = new URL(req.url).searchParams.get("kind") === "selfie" ? "selfie" : "doc";

  const submission = await prisma.kycSubmission.findUnique({
    where: { id: submissionId },
  });

  if (!submission || submission.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const filePath = kind === "selfie" ? submission.selfiePath : submission.docFilePath;
    const mime = kind === "selfie" ? submission.selfieMime : submission.docMimeType;
    const bytes = await readPrivateKycFile(filePath);

    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "File unavailable" }, { status: 404 });
  }
}
