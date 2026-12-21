"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { INTEREST_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function InterestsPage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/onboarding/interests");
    }
    if (session?.user?.interests?.length && selected.length === 0) {
      setSelected(session.user.interests);
    }
  }, [status, session, router, selected.length]);

  const toggle = (title: string) => {
    setSelected((prev) =>
      prev.includes(title) ? prev.filter((i) => i !== title) : [...prev, title]
    );
  };

  const handleSave = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/onboarding/interests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interests: selected }),
      });
      if (!res.ok) throw new Error("Failed to save interests");
      await update();
      toast.success("Travel interests saved — match scores updated!");
      router.push("/explore");
      router.refresh();
    } catch {
      toast.error("Could not save interests. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page max-w-4xl py-10">
      <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-300">
        <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-white">
          Step 3 of 3
        </span>
        <span>Travel interests</span>
      </div>

      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-ink-900 dark:text-slate-100">
              Choose your interests
            </h1>
            <p className="mt-1 text-sm text-brand-700 dark:text-brand-400">
              Select all that apply — we&apos;ll use them to personalize destination match scores.
            </p>
          </div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            {selected.length} selected
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {INTEREST_OPTIONS.map((item) => {
            const active = selected.includes(item.title);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(item.title)}
                className={cn(
                  "group relative aspect-[4/3] overflow-hidden rounded-2xl border-2 text-left transition",
                  active
                    ? "border-brand-500 ring-2 ring-brand-500/30"
                    : "border-transparent hover:border-brand-300"
                )}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div
                  className={cn(
                    "absolute inset-0 transition",
                    active
                      ? "bg-brand-600/45"
                      : "bg-gradient-to-t from-black/70 via-black/25 to-transparent"
                  )}
                />
                {active && (
                  <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white shadow">
                    <Check className="h-4 w-4" />
                  </span>
                )}
                <span className="absolute bottom-3 left-3 text-base font-bold text-white">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={() => router.push("/explore")}
            className="text-sm font-medium text-ink-500 underline hover:text-brand-600"
          >
            Skip for now
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={busy}
            className="btn-primary px-6 py-3"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Save &amp; explore destinations
          </button>
        </div>
        <p className="mt-4 text-center text-xs text-ink-400">
          You can update your interests anytime from Account Settings.
        </p>
      </div>
    </div>
  );
}
