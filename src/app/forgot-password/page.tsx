"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setBusy(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.error || "Could not send reset email.");
        return;
      }

      setSubmitted(true);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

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

        {submitted ? (
          <div className="mt-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <MailCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-ink-900 dark:text-slate-100">
              Check your inbox
            </h1>
            <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
              If an account exists for{" "}
              <span className="font-semibold text-ink-900 dark:text-slate-100">
                {email.trim()}
              </span>
              , we sent a password reset link that expires in 30 minutes. Check
              your spam folder if you don&apos;t see it shortly.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <Link href="/login" className="btn-primary w-full py-2.5">
                Return to log in
              </Link>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="btn-secondary w-full py-2.5"
              >
                Try a different email
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-ink-900 dark:text-slate-100">
                Reset your password
              </h1>
              <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
                Enter your account email and we&apos;ll send you a secure reset link.
              </p>
            </div>
            <div>
              <label
                htmlFor="reset-email"
                className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300"
              >
                Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn-primary w-full py-3"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Send reset link
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
