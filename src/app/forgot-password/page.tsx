"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="container-page flex min-h-[calc(100vh-12rem)] items-center justify-center py-12">
      <div className="card-surface w-full max-w-md p-6 sm:p-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-600"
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
              Email delivery not configured yet
            </h1>
            <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
              In production, a reset link will be sent to{" "}
              <span className="font-semibold text-ink-900 dark:text-slate-100">{email}</span> once
              SMTP or an email provider (e.g., Resend) is connected.
            </p>
            <Link href="/login" className="btn-primary mt-6 w-full">
              Return to log in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-ink-900 dark:text-slate-100">
                Reset your password
              </h1>
              <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
                Enter your account email to request a password reset link.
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary w-full py-3">
              Send reset link
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
