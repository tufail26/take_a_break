"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, Check, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { INTEREST_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const router = useRouter();
  const { status, update } = useSession();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [homeCity, setHomeCity] = useState("");
  const [country, setCountry] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/settings");
      return;
    }
    if (status !== "authenticated") return;

    fetch("/api/profile")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load profile");
        return r.json();
      })
      .then((data) => {
        if (!data?.user) throw new Error("Missing profile");
        setName(data.user.name || "");
        setPhone(data.user.phone || "");
        setHomeCity(data.user.homeCity || "");
        setCountry(data.user.country || "");
        setBio(data.user.bio || "");
        setInterests(data.user.interests || []);
        setLoadFailed(false);
      })
      .catch(() => {
        setLoadFailed(true);
        toast.error("Could not load settings. Please refresh.");
      })
      .finally(() => setLoading(false));
  }, [status, router]);

  const toggleInterest = (title: string) => {
    setInterests((prev) =>
      prev.includes(title) ? prev.filter((i) => i !== title) : [...prev, title]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, homeCity, country, bio, interests }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error || "Could not save settings.");
        return;
      }
      await update();
      toast.success("Profile and interests updated!");
      router.refresh();
    } catch {
      toast.error("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="container-page flex items-center justify-center py-24 text-sm text-ink-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading settings...
      </div>
    );
  }

  return (
    <div className="container-page max-w-3xl py-8">
      <Link
        href="/profile"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
      >
        <ArrowLeft className="h-4 w-4" /> Back to profile
      </Link>

      <h1 className="mt-4 text-3xl font-bold text-ink-900 dark:text-slate-100">Account settings</h1>
      <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
        Keep your public traveler bio and travel interests up to date.
      </p>

      <form onSubmit={handleSave} className="card-surface mt-6 space-y-6 p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-name" className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300">
              Display name
            </label>
            <input
              id="s-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="s-phone" className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300">
              Phone (private)
            </label>
            <input
              id="s-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="s-city" className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300">
              Home city
            </label>
            <input
              id="s-city"
              value={homeCity}
              onChange={(e) => setHomeCity(e.target.value)}
              placeholder="Bengaluru"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="s-country" className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300">
              Country
            </label>
            <input
              id="s-country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="India"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="s-bio" className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-slate-300">
            Short travel bio
          </label>
          <textarea
            id="s-bio"
            rows={3}
            maxLength={320}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your travel pace, favorite trips, or hobbies..."
            className="input-field"
          />
          <p className="mt-1 text-right text-xs text-ink-400 dark:text-slate-500">{bio.length}/320</p>
        </div>

        <div>
          <p className="mb-2.5 text-sm font-medium text-ink-700 dark:text-slate-300">
            Travel interests (powers destination match scores)
          </p>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((item) => {
              const active = interests.includes(item.title);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleInterest(item.title)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition",
                    active
                      ? "bg-brand-500 text-white"
                      : "border border-gray-200 bg-white text-ink-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-400"
                  )}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                  {item.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 pt-5 dark:border-slate-800">
          <button type="submit" disabled={saving || loadFailed} className="btn-primary px-6 py-2.5">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
