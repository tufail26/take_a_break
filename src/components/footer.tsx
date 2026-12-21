import Link from "next/link";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="container-page flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <p className="font-bold text-brand-700 dark:text-brand-400">Take a Break</p>
            <p className="text-xs text-ink-500 dark:text-slate-400">
              Find travel buddies. Travel cheaper together.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-500 dark:text-slate-400">
          <Link href="/explore" className="hover:text-brand-600 dark:hover:text-brand-400">
            Explore
          </Link>
          <Link href="/my-cohorts" className="hover:text-brand-600 dark:hover:text-brand-400">
            My Cohorts
          </Link>
          <Link href="/wishlist" className="hover:text-brand-600 dark:hover:text-brand-400">
            Wishlist
          </Link>
          <Link href="/terms" className="hover:text-brand-600 dark:hover:text-brand-400">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:text-brand-600 dark:hover:text-brand-400">
            Privacy Policy
          </Link>
        </div>

        <p className="text-xs text-ink-400 dark:text-slate-500">
          © {new Date().getFullYear()} Take a Break. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
