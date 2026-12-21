import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatDateRange(start: Date | string, end: Date | string): string {
  const s = new Date(start);
  const e = new Date(end);
  const sameYear = s.getUTCFullYear() === e.getUTCFullYear();
  const startFmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: "UTC",
  }).format(s);
  const endFmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(e);
  return `${startFmt} – ${endFmt}`;
}

export function getDaysLeft(cutoff: Date | string): number {
  const diffMs = new Date(cutoff).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function computeMatchScore(
  baseScore: number,
  tags: string[],
  userInterests: string[]
): number {
  if (!userInterests.length) return baseScore;
  const normalizedInterests = new Set(userInterests.map((i) => i.toLowerCase()));
  let overlap = 0;
  for (const tag of tags) {
    const t = tag.toLowerCase();
    for (const interest of normalizedInterests) {
      if (t.includes(interest) || interest.includes(t)) {
        overlap += 1;
        break;
      }
    }
  }
  const adjusted = baseScore - 8 + overlap * 7;
  return Math.max(55, Math.min(99, adjusted));
}

export function isAtLeast18(dob: Date): boolean {
  const today = new Date();
  const cutoff = new Date(
    Date.UTC(today.getUTCFullYear() - 18, today.getUTCMonth(), today.getUTCDate())
  );
  return dob <= cutoff;
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "T";
}
