import Link from "next/link";

export const metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-bold text-ink-900 dark:text-slate-100">Terms of Service</h1>
      <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
        Draft template — review with legal counsel before production launch.
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-700 dark:text-slate-300">
        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-slate-100">
            1. Eligibility &amp; Accounts
          </h2>
          <p className="mt-2">
            You must be at least 18 years old to create a Take a Break account and join
            a travel cohort. You agree to provide accurate legal information
            matching your government-issued identification and to keep your
            account credentials secure.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-slate-100">
            2. Cohort Participation &amp; Payments
          </h2>
          <p className="mt-2">
            Joining a cohort reserves a spot subject to group capacity and
            applicable signup cutoffs. Shared expenses, booking confirmations,
            and cancellation terms will be presented clearly before any payment
            is collected.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-slate-100">
            3. Anti-Discrimination &amp; Community Conduct
          </h2>
          <p className="mt-2">
            Take a Break is committed to respectful, inclusive group travel. Harassment,
            discrimination, fraud, or unsafe behavior inside group chats or on
            trips may result in immediate account suspension.
          </p>
        </section>
      </div>

      <Link href="/explore" className="btn-secondary mt-10">
        Back to Explore
      </Link>
    </div>
  );
}
