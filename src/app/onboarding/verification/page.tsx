"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  FileText,
  Loader2,
  RefreshCw,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { KYC_DOC_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const STEPS = ["ID Upload", "Selfie", "Review"] as const;
const MAX_KYC_MB = 2;
const MAX_KYC_BYTES = MAX_KYC_MB * 1024 * 1024;
const ALLOWED_ID_MIMES = new Set(["image/jpeg", "image/png", "application/pdf"]);
const ALLOWED_SELFIE_MIMES = new Set(["image/jpeg", "image/png"]);

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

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
      bytes[0] === 0x25 && // %
      bytes[1] === 0x50 && // P
      bytes[2] === 0x44 && // D
      bytes[3] === 0x46 && // F
      bytes[4] === 0x2d    // -
    );
  }
  return false;
}

export default function VerificationPage() {
  const router = useRouter();
  const { status, update } = useSession();

  const [step, setStep] = useState(0);
  const [docType, setDocType] = useState("");
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idPreviewUrl, setIdPreviewUrl] = useState<string | null>(null);
  const [idError, setIdError] = useState<string | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreviewUrl, setSelfiePreviewUrl] = useState<string | null>(null);
  const [selfieError, setSelfieError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [webcamActive, setWebcamActive] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/onboarding/verification");
    }
  }, [status, router]);

  useEffect(() => {
    return () => {
      if (idPreviewUrl) URL.revokeObjectURL(idPreviewUrl);
      if (selfiePreviewUrl) URL.revokeObjectURL(selfiePreviewUrl);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [idPreviewUrl, selfiePreviewUrl]);

  const stopWebcam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setWebcamActive(false);
  };

  const clearIdFile = () => {
    if (idPreviewUrl) URL.revokeObjectURL(idPreviewUrl);
    setIdFile(null);
    setIdPreviewUrl(null);
  };

  const clearSelfieFile = () => {
    if (selfiePreviewUrl) URL.revokeObjectURL(selfiePreviewUrl);
    setSelfieFile(null);
    setSelfiePreviewUrl(null);
  };

  const failId = (message: string) => {
    clearIdFile();
    setIdError(message);
    toast.error(message);
  };

  const failSelfie = (message: string) => {
    clearSelfieFile();
    setSelfieError(message);
    toast.error(message);
  };

  const startWebcam = async () => {
    setWebcamError(null);
    setSelfieError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setWebcamError("Camera not supported in this browser. Please upload a photo instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      streamRef.current = stream;
      setWebcamActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setWebcamError("Camera permission denied. You can upload a selfie photo below instead.");
    }
  };

  const captureFromWebcam = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        stopWebcam();
        if (blob.size === 0) {
          failSelfie("Captured selfie was empty. Please try again.");
          return;
        }
        if (blob.size > MAX_KYC_BYTES) {
          failSelfie(
            `Captured selfie is ${formatMb(blob.size)}. Maximum allowed size is ${MAX_KYC_MB} MB.`
          );
          return;
        }
        const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });
        if (selfiePreviewUrl) URL.revokeObjectURL(selfiePreviewUrl);
        setSelfieError(null);
        setSelfieFile(file);
        setSelfiePreviewUrl(URL.createObjectURL(file));
      },
      "image/jpeg",
      0.85
    );
  };

  const handleIdFile = async (file: File | undefined) => {
    if (!file) return;
    setIdError(null);

    if (!ALLOWED_ID_MIMES.has(file.type)) {
      failId("ID document must be JPG, PNG, or PDF.");
      return;
    }
    if (file.size === 0) {
      failId("Uploaded file cannot be empty.");
      return;
    }
    if (file.size > MAX_KYC_BYTES) {
      failId(
        `"${file.name}" is ${formatMb(file.size)}. Each file must be ${MAX_KYC_MB} MB or smaller.`
      );
      return;
    }

    const validHeader = await matchesDeclaredMime(file);
    if (!validHeader) {
      failId("File contents do not match the declared JPG, PNG, or PDF type.");
      return;
    }

    if (idPreviewUrl) URL.revokeObjectURL(idPreviewUrl);
    setIdFile(file);
    setIdPreviewUrl(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
  };

  const handleSelfieUpload = async (file: File | undefined) => {
    if (!file) return;
    stopWebcam();
    setSelfieError(null);

    if (!ALLOWED_SELFIE_MIMES.has(file.type)) {
      failSelfie("Selfie must be a JPG or PNG image.");
      return;
    }
    if (file.size === 0) {
      failSelfie("Uploaded selfie cannot be empty.");
      return;
    }
    if (file.size > MAX_KYC_BYTES) {
      failSelfie(
        `"${file.name}" is ${formatMb(file.size)}. Each file must be ${MAX_KYC_MB} MB or smaller.`
      );
      return;
    }

    const validHeader = await matchesDeclaredMime(file);
    if (!validHeader) {
      failSelfie("Selfie contents do not match a valid JPG or PNG image.");
      return;
    }

    if (selfiePreviewUrl) URL.revokeObjectURL(selfiePreviewUrl);
    setSelfieFile(file);
    setSelfiePreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!docType || !idFile || !selfieFile) return;
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("docType", docType);
      formData.append("idFile", idFile);
      formData.append("selfieFile", selfieFile);

      const res = await fetch("/api/onboarding/kyc", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error || "Could not submit verification.");
        return;
      }
      await update();
      toast.success("Verification submitted for review!");
      router.push("/onboarding/interests");
    } catch {
      toast.error("Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const canNext =
    (step === 0 && Boolean(docType) && Boolean(idFile) && !idError) ||
    (step === 1 && Boolean(selfieFile) && !selfieError);

  return (
    <div className="container-page max-w-2xl py-10">
      <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-300">
        <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-white">
          Step 2 of 3
        </span>
        <span>Identity verification</span>
      </div>

      <div className="card-surface p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-brand-600 dark:text-brand-400" />
          <h1 className="text-2xl font-bold text-ink-900 dark:text-slate-100">Verify identity</h1>
        </div>
        <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
          Files are stored privately outside public web paths and reviewed solely for traveler safety.
        </p>
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p>
            <strong>Demo only:</strong> Please upload a sample image or file instead of a real government ID or personal document.
          </p>
        </div>

        {/* Stepper */}
        <div className="mt-6 grid grid-cols-3 gap-2">
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={cn(
                "rounded-xl border px-3 py-2 text-center text-xs font-semibold sm:text-sm",
                i === step
                  ? "border-brand-500 bg-brand-500 text-white"
                  : i < step
                  ? "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300"
                  : "border-gray-200 bg-white text-ink-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
              )}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Step 0: ID Upload */}
        {step === 0 && (
          <div className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="doc-type"
                className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300"
              >
                Government ID type
              </label>
              <select
                id="doc-type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="input-field"
              >
                <option value="">Choose ID type...</option>
                {KYC_DOC_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void handleIdFile(e.dataTransfer.files[0]);
              }}
              className={cn(
                "rounded-2xl border-2 border-dashed p-6 text-center transition",
                idError
                  ? "border-red-400 bg-red-50/60 dark:border-red-500/60 dark:bg-red-500/10"
                  : dragging
                  ? "border-brand-500 bg-brand-50 dark:bg-brand-500/20"
                  : "border-brand-300 bg-brand-50/30 dark:border-brand-500/40 dark:bg-brand-500/10"
              )}
            >
              {idFile ? (
                <div className="space-y-3">
                  {idPreviewUrl ? (
                    <img
                      src={idPreviewUrl}
                      alt="Uploaded ID preview"
                      className="mx-auto max-h-56 rounded-xl object-contain"
                    />
                  ) : (
                    <div className="mx-auto flex max-w-xs items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                      <FileText className="h-8 w-8 text-brand-600 dark:text-brand-400" />
                      <div className="min-w-0 text-left">
                        <p className="truncate text-sm font-semibold text-ink-900 dark:text-slate-100">
                          {idFile.name}
                        </p>
                        <p className="text-xs text-ink-500 dark:text-slate-400">
                          {(idFile.size / 1024).toFixed(0)} KB · PDF
                        </p>
                      </div>
                    </div>
                  )}
                  <label className="btn-secondary cursor-pointer">
                    Replace file
                    <input
                      type="file"
                      accept="image/jpeg,image/png,application/pdf"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        void handleIdFile(file);
                      }}
                    />
                  </label>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 py-4">
                  <UploadCloud className="h-10 w-10 text-brand-600 dark:text-brand-400" />
                  <p className="text-sm font-semibold text-ink-900 dark:text-slate-100">
                    Drag &amp; drop your ID here, or choose a file
                  </p>
                  <p className="text-xs text-ink-500 dark:text-slate-400">
                    JPG, PNG, or PDF (max {MAX_KYC_MB} MB)
                  </p>
                  <label className="btn-primary mt-2 cursor-pointer">
                    Choose file
                    <input
                      type="file"
                      accept="image/jpeg,image/png,application/pdf"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        void handleIdFile(file);
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            {idError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{idError}</span>
              </div>
            )}
          </div>
        )}

        {/* Step 1: Selfie */}
        {step === 1 && (
          <div className="mt-6 space-y-5 text-center">
            {webcamActive ? (
              <div className="space-y-4">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="mx-auto aspect-[4/3] w-full max-w-sm rounded-2xl bg-black object-cover"
                />
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={captureFromWebcam}
                    className="btn-primary"
                  >
                    <Camera className="h-4 w-4" /> Capture photo
                  </button>
                  <button
                    type="button"
                    onClick={stopWebcam}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : selfiePreviewUrl ? (
              <div className="space-y-4">
                <img
                  src={selfiePreviewUrl}
                  alt="Selfie preview"
                  className="mx-auto h-48 w-48 rounded-full border-4 border-brand-500 object-cover"
                />
                <div className="flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={startWebcam} className="btn-secondary">
                    <RefreshCw className="h-4 w-4" /> Retake with webcam
                  </button>
                  <label className="btn-ghost cursor-pointer border border-gray-200 dark:border-slate-700">
                    Upload different photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        void handleSelfieUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  "rounded-2xl border-2 border-dashed p-8 transition",
                  selfieError
                    ? "border-red-400 bg-red-50/60 dark:border-red-500/60 dark:bg-red-500/10"
                    : "border-brand-300 bg-brand-50/30 dark:border-brand-500/40 dark:bg-brand-500/10"
                )}
              >
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-brand-500 bg-white text-brand-600 dark:bg-slate-800 dark:text-brand-400">
                  <Camera className="h-10 w-10" />
                </div>
                <p className="mt-4 text-sm font-semibold text-ink-900 dark:text-slate-100">
                  Take a clear selfie matching your ID photo
                </p>
                <p className="mt-1 text-xs text-ink-500 dark:text-slate-400">
                  Good lighting, no sunglasses, face centered. JPG or PNG (max {MAX_KYC_MB} MB).
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={startWebcam} className="btn-primary">
                    <Camera className="h-4 w-4" /> Open webcam
                  </button>
                  <label className="btn-secondary cursor-pointer">
                    Upload photo instead
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        void handleSelfieUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>
            )}

            {selfieError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm font-medium text-red-700 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{selfieError}</span>
              </div>
            )}

            {webcamError && (
              <p className="text-xs font-medium text-amber-700 dark:text-amber-300">{webcamError}</p>
            )}
          </div>
        )}

        {/* Step 2: Review */}
        {step === 2 && (
          <div className="mt-6 space-y-5">
            <div className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800 dark:bg-brand-500/15 dark:text-brand-200">
              <CheckCircle2 className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              Ready to submit:{" "}
              <strong>
                {KYC_DOC_OPTIONS.find((d) => d.value === docType)?.label}
              </strong>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-200 p-4 text-center dark:border-slate-700">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-slate-400">
                  ID Document
                </p>
                {idPreviewUrl ? (
                  <img
                    src={idPreviewUrl}
                    alt="ID preview"
                    className="mx-auto max-h-40 rounded-lg object-contain"
                  />
                ) : (
                  <p className="py-10 text-sm text-ink-700 dark:text-slate-300">{idFile?.name}</p>
                )}
              </div>
              <div className="rounded-xl border border-gray-200 p-4 text-center dark:border-slate-700">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-slate-400">
                  Selfie
                </p>
                {selfiePreviewUrl && (
                  <img
                    src={selfiePreviewUrl}
                    alt="Selfie review"
                    className="mx-auto h-36 w-36 rounded-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            {step > 0 && (
              <button
                type="button"
                onClick={() => {
                  stopWebcam();
                  setStep((s) => s - 1);
                }}
                className="btn-secondary"
              >
                Back
              </button>
            )}
            <Link
              href="/onboarding/interests"
              className="text-sm font-medium text-ink-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
            >
              Skip for now
            </Link>
          </div>

          {step < 2 ? (
            <button
              type="button"
              disabled={!canNext}
              onClick={() => {
                stopWebcam();
                setStep((s) => s + 1);
              }}
              className="btn-primary px-6"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={handleSubmit}
              className="btn-primary px-6"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit verification
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
