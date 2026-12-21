"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  targetType: "DESTINATION" | "COHORT";
  targetId: string;
  initialSaved: boolean;
  className?: string;
  showLabel?: boolean;
  onChange?: (saved: boolean) => void;
}

export function WishlistButton({
  targetType,
  targetId,
  initialSaved,
  className,
  showLabel = false,
  onChange,
}: WishlistButtonProps) {
  const { status } = useSession();
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (status !== "authenticated") {
      toast.info("Sign in to save items to your wishlist.");
      router.push(`/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (busy) return;
    setBusy(true);
    const next = !saved;
    setSaved(next);

    try {
      const res = await fetch("/api/wishlist/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId }),
      });
      if (!res.ok) throw new Error("Failed to update wishlist");
      const data = await res.json();
      setSaved(Boolean(data.saved));
      onChange?.(Boolean(data.saved));
      toast.success(data.saved ? "Saved to wishlist" : "Removed from wishlist");
    } catch {
      setSaved(!next);
      toast.error("Could not update wishlist. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border border-white/60 bg-white/90 px-2.5 py-2 text-xs font-semibold text-ink-700 shadow-sm backdrop-blur transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:bg-slate-900",
        saved && "text-red-500 dark:text-red-400",
        className
      )}
    >
      <Heart className={cn("h-4 w-4", saved && "fill-red-500 text-red-500")} />
      {showLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
