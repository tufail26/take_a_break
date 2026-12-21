import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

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
export const MAX_KYC_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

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
  const userDir = path.join(STORAGE_ROOT, safeUserDir);
  await mkdir(userDir, { recursive: true });

  const fileId = `${kind}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${extForMime(file.type)}`;
  const relativePath = path.join(safeUserDir, fileId);
  const fullPath = path.join(STORAGE_ROOT, relativePath);

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(fullPath, buffer, { mode: 0o600 });

  return {
    relativePath,
    mimeType: file.type,
    originalName: path.basename(file.name).slice(0, 120),
  };
}

export async function readPrivateKycFile(relativePath: string): Promise<Buffer> {
  const resolved = path.resolve(STORAGE_ROOT, relativePath);
  if (!resolved.startsWith(STORAGE_ROOT + path.sep)) {
    throw new Error("Invalid storage path");
  }
  return readFile(resolved);
}
