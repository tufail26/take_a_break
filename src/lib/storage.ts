import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { get, put } from "@vercel/blob";

const STORAGE_ROOT = path.resolve(
  process.cwd(),
  process.env.KYC_STORAGE_DIR || "./storage/kyc"
);

export const ALLOWED_DOC_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "application/pdf",
]);

export const ALLOWED_SELFIE_MIMES = new Set(["image/jpeg", "image/png"]);
// 2 MB per file so doc + selfie + multipart overhead stays under Vercel Hobby's 4.5 MB body limit
export const MAX_KYC_FILE_BYTES = 2 * 1024 * 1024;

function isVercelBlobEnabled(): boolean {
  return Boolean(
    process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN
  );
}

function extForMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "application/pdf":
      return ".pdf";
    default:
      return ".bin";
  }
}

export async function savePrivateKycFile(
  userId: string,
  kind: "doc" | "selfie",
  file: File
): Promise<{ relativePath: string; mimeType: string; originalName: string }> {
  const safeUserDir = path.basename(userId);
  const fileId = `${kind}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${extForMime(file.type)}`;
  const relativePath = `${safeUserDir}/${fileId}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const originalName = path.basename(file.name).slice(0, 120);

  if (isVercelBlobEnabled()) {
    const blob = await put(`kyc/${relativePath}`, buffer, {
      access: "private",
      contentType: file.type,
      addRandomSuffix: false,
    });

    return {
      relativePath: blob.pathname,
      mimeType: file.type,
      originalName,
    };
  }

  if (process.env.VERCEL === "1") {
    throw new Error(
      "KYC upload failed: connect a Private Vercel Blob store to this project."
    );
  }

  const userDir = path.join(STORAGE_ROOT, safeUserDir);
  await mkdir(userDir, { recursive: true });
  const fullPath = path.join(STORAGE_ROOT, relativePath);
  await writeFile(fullPath, buffer, { mode: 0o600 });

  return {
    relativePath,
    mimeType: file.type,
    originalName,
  };
}

export async function readPrivateKycFile(
  relativePath: string
): Promise<Buffer> {
  if (isVercelBlobEnabled()) {
    const result = await get(relativePath, { access: "private" });
    if (!result || !result.stream) {
      throw new Error("KYC file not found");
    }
    return Buffer.from(await new Response(result.stream).arrayBuffer());
  }

  const resolved = path.resolve(STORAGE_ROOT, relativePath);
  if (!resolved.startsWith(STORAGE_ROOT + path.sep)) {
    throw new Error("Invalid storage path");
  }
  return readFile(resolved);
}