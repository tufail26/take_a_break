"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowRight, Calendar, Loader2 } from "lucide-react";
import { toast } from "sonner";

function getMaxDobFor18Plus(): string {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() - 18);
  return d.toISOString().slice(0, 10);
}

export default function OnboardingProfilePage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [legalFirstName, setLegalFirstName] = useState("");
  const [legalLastName, setLegalLastName] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const maxDob = getMaxDobFor18Plus();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/onboarding");
    }
    if (session?.user?.email && !email) {
      setEmail(session.user.email);
    }
    if (session?.user?.name && !legalFirstName && !legalLastName) {
      const parts = session.user.name.trim().split(/\s+/);
      setLegalFirstName(parts[0] || "");
      setLegalLastName(parts.slice(1).join(" "));
    }
  }, [status, session, router, email, legalFirstName, legalLastName]);

  const isValid =
    legalFirstName.trim().length > 0 &&
    legalLastName.trim().length > 0 &&
    dob.length === 10 &&
    email.trim().length > 0 &&
    acceptTerms;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setError(null);
    setBusy(true);

    try {
      const res = await fetch("/api/onboarding/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          legalFirstName,
          legalLastName,
          dob,
          email,
          acceptTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save details.");
        return;
      }
      toast.success("Legal details saved.");
      router.push("/onboarding/verification");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="container-page py-20 text-center text-sm text-ink-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="container-page max-w-2xl py-10">
      <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-300">
        <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-white">
          Step 1 of 3
        </span>
        <span>Legal details</span>
      </div>

      <div className="card-surface p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-ink-900 dark:text-slate-100">Finish signing up</h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
          Make sure this matches the name on your government-issued ID.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="first-name"
                className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300"
              >
                Legal first name
              </label>
              <input
                id="first-name"
                required
                value={legalFirstName}
                onChange={(e) => setLegalFirstName(e.target.value)}
                placeholder="First name on ID"
                className="input-field"
              />
            </div>
            <div>
              <label
                htmlFor="last-name"
                className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300"
              >
                Legal surname
              </label>
              <input
                id="last-name"
                required
                value={legalLastName}
                onChange={(e) => setLegalLastName(e.target.value)}
                placeholder="Surname on ID"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="dob"
              className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300"
            >
              Date of birth
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                id="dob"
                type="date"
                required
                max={maxDob}
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <p className="mt-1.5 text-xs text-ink-500 dark:text-slate-400">
              You must be at least 18 years old. Your date of birth is never shown publicly.
            </p>
          </div>

          <div>
            <label
              htmlFor="onboard-email"
              className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300"
            >
              Email
            </label>
            <input
              id="onboard-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-ink-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
            />
            <span>
              I agree to Take a Break&apos;s{" "}
              <Link
                href="/terms"
                target="_blank"
                className="font-semibold text-brand-700 underline dark:text-brand-400"
              >
                Terms of Service
              </Link>
              , Anti-Discrimination Policy, and acknowledge the{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="font-semibold text-brand-700 underline dark:text-brand-400"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link href="/explore" className="text-sm font-medium text-ink-500 hover:text-brand-600">
              Skip for now
            </Link>
            <button
              type="submit"
              disabled={!isValid || busy}
              className="btn-primary px-6 py-3"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Agree and continue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
