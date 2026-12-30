import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";

export default function ForgotPasswordPage() {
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

        <div className="mt-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <Info className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-ink-900 dark:text-slate-100">
            Password reset unavailable
          </h1>
          <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
            Email delivery is not configured in this demo yet, so reset links
            cannot be sent automatically. If you are testing the app, feel free
            to create a new account with a different email address.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link href="/login" className="btn-primary w-full py-2.5">
              Return to log in
            </Link>
            <Link href="/signup" className="btn-secondary w-full py-2.5">
              Create a new account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
