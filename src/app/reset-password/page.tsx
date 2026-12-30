"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) {
      setTokenValid(false);
      setChecking(false);
      return;
    }

    fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`, {
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setTokenValid(Boolean(data?.valid));
      })
      .catch(() => {
        if (!active) return;
        setTokenValid(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    if (password.length > 72) {
      setFormError("Password must be 72 characters or fewer.");
      return;
    }
    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message = data?.error || "Could not reset password.";
        setFormError(message);
        toast.error(message);
        return;
      }

      setDone(true);
      toast.success("Password updated! You can now log in.");
    } catch {
      const message = "Network error. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  if (checking) {
    return (
      <div className="mt-8 flex flex-col items-center justify-center py-6 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-brand-600 dark:text-brand-400" />
        <p className="mt-3 text-sm text-ink-500 dark:text-slate-400">
          Verifying reset link...
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mt-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-ink-900 dark:text-slate-100">
          Password updated
        </h1>
        <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
          Your password has been reset. You can now sign in with your new password.
        </p>
        <Link href="/login" className="btn-primary mt-6 w-full py-2.5">
          Go to log in
        </Link>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="mt-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-ink-900 dark:text-slate-100">
          Invalid or expired link
        </h1>
        <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
          This password reset link is no longer valid. Reset links expire after
          30 minutes and can only be used once.
        </p>
        <Link href="/forgot-password" className="btn-primary mt-6 w-full py-2.5">
          Request a new reset link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-ink-900 dark:text-slate-100">
          Choose a new password
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
          Must be at least 8 characters long.
        </p>
      </div>

      <div>
        <label
          htmlFor="new-password"
          className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300"
        >
          New password
        </label>
        <div className="relative">
          <input
            id="new-password"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            className="input-field pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 dark:hover:text-slate-200"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="confirm-password"
          className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300"
        >
          Confirm new password
        </label>
        <input
          id="confirm-password"
          type={showPassword ? "text" : "password"}
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter new password"
          className="input-field"
        />
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <button type="submit" disabled={busy} className="btn-primary w-full py-3">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Update password
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="container-page flex min-h-[calc(100vh-12rem)] items-center justify-center py-12">
      <div className="card-surface w-full max-w-md p-6 sm:p-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to log in
        </Link>

        <Suspense
          fallback={
            <div className="mt-8 flex justify-center py-6">
              <Loader2 className="h-7 w-7 animate-spin text-brand-600 dark:text-brand-400" />
            </div>
          }
        >
          <ResetPasswordContent />
        </Suspense>
      </div>
    </div>
  );
}
