import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { isGoogleAuthEnabled } from "@/lib/auth";

export const metadata = {
  title: "Sign up",
};

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-center text-sm text-ink-500">Loading...</div>}>
      <AuthForm initialMode="signup" googleEnabled={isGoogleAuthEnabled} />
    </Suspense>
  );
}
