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

async function matchesDeclaredMime(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());

  if (file.type === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }
  if (file.type === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (file.type === "application/pdf") {
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }
  return false;
}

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

    if (idFile.size === 0 || selfieFile.size === 0) {
      return NextResponse.json(
        { error: "Uploaded files cannot be empty." },
        { status: 400 }
      );
    }

    const maxMb = Math.round(MAX_KYC_FILE_BYTES / (1024 * 1024));
    if (idFile.size > MAX_KYC_FILE_BYTES || selfieFile.size > MAX_KYC_FILE_BYTES) {
      return NextResponse.json(
        { error: `Each file must be ${maxMb} MB or smaller.` },
        { status: 400 }
      );
    }

    const [docValid, selfieValid] = await Promise.all([
      matchesDeclaredMime(idFile),
      matchesDeclaredMime(selfieFile),
    ]);
    if (!docValid || !selfieValid) {
      return NextResponse.json(
        { error: "File contents do not match the declared JPG, PNG, or PDF type." },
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
