import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <Compass className="h-12 w-12 text-brand-500" />
      <h1 className="mt-4 text-3xl font-bold text-ink-900 dark:text-slate-100">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-ink-500 dark:text-slate-400">
        The destination, cohort, or profile you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link href="/explore" className="btn-primary mt-6">
        Explore destinations
      </Link>
    </div>
  );
}
