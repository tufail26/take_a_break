import { NextResponse } from "next/server";
import { KycDocType } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_DOC_MIMES,
  ALLOWED_SELFIE_MIMES,
  MAX_KYC_FILE_BYTES,
  savePrivateKycFile,
} from "@/lib/storage";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const latest = await prisma.kycSubmission.findFirst({
    where: { userId: session.user.id },
    orderBy: { submittedAt: "desc" },
    select: {
      id: true,
      docType: true,
      docMimeType: true,
      docOrigName: true,
      status: true,
      submittedAt: true,
      reviewedAt: true,
    },
  });

  return NextResponse.json({ submission: latest });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const docTypeRaw = String(formData.get("docType") || "").toUpperCase();
    const idFile = formData.get("idFile");
    const selfieFile = formData.get("selfieFile");

    if (!["PASSPORT", "LICENSE", "AADHAR"].includes(docTypeRaw)) {
      return NextResponse.json(
        { error: "Select a valid ID document type." },
        { status: 400 }
      );
    }

    if (!(idFile instanceof File) || !(selfieFile instanceof File)) {
      return NextResponse.json(
        { error: "Both ID document and selfie are required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_DOC_MIMES.has(idFile.type)) {
      return NextResponse.json(
        { error: "ID document must be JPG, PNG, or PDF." },
        { status: 400 }
      );
    }

    if (!ALLOWED_SELFIE_MIMES.has(selfieFile.type)) {
      return NextResponse.json(
        { error: "Selfie must be a JPG or PNG image." },
        { status: 400 }
      );
    }

    if (idFile.size > MAX_KYC_FILE_BYTES || selfieFile.size > MAX_KYC_FILE_BYTES) {
      return NextResponse.json(
        { error: "Each file must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const [savedDoc, savedSelfie] = await Promise.all([
      savePrivateKycFile(session.user.id, "doc", idFile),
      savePrivateKycFile(session.user.id, "selfie", selfieFile),
    ]);

    const submission = await prisma.$transaction(async (tx) => {
      const created = await tx.kycSubmission.create({
        data: {
          userId: session.user.id,
          docType: docTypeRaw as KycDocType,
          docFilePath: savedDoc.relativePath,
          docMimeType: savedDoc.mimeType,
          docOrigName: savedDoc.originalName,
          selfiePath: savedSelfie.relativePath,
          selfieMime: savedSelfie.mimeType,
          status: "PENDING",
        },
        select: {
          id: true,
          docType: true,
          docOrigName: true,
          status: true,
          submittedAt: true,
        },
      });

      await tx.user.update({
        where: { id: session.user.id },
        data: { kycStatus: "PENDING" },
      });

      await tx.notification.create({
        data: {
          userId: session.user.id,
          title: "Verification submitted",
          message: "We received your ID and selfie. Status is now Pending Review.",
          href: "/profile",
        },
      });

      return created;
    });

    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    console.error("KYC upload error:", error);
    return NextResponse.json(
      { error: "Unable to process verification upload." },
      { status: 500 }
    );
  }
}
