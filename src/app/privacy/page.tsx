import Link from "next/link";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-bold text-ink-900 dark:text-slate-100">Privacy Policy</h1>
      <p className="mt-2 text-sm text-ink-500 dark:text-slate-400">
        Draft template — review with legal counsel before production launch.
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-700 dark:text-slate-300">
        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-slate-100">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            We collect account details (name, email, optional phone), onboarding
            details (date of birth, travel interests), cohort memberships,
            wishlists, and group chat messages. Date of birth, email, and KYC
            verification documents are never shown on public traveler profiles.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-slate-100">
            2. Identity Verification Documents
          </h2>
          <p className="mt-2">
            Government ID uploads and selfies are stored privately outside
            public web directories and accessed strictly for verification
            review. Before launching publicly, production deployments should use
            encrypted object storage, short-lived signed URLs, and automated
            retention deletion policies.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-slate-100">
            3. Your Choices
          </h2>
          <p className="mt-2">
            You can update your profile, travel interests, and cohort
            memberships anytime from Account Settings.
          </p>
        </section>
      </div>

      <Link href="/explore" className="btn-secondary mt-10">
        Back to Explore
      </Link>
    </div>
  );
}
