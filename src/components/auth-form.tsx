"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Compass, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AuthFormProps {
  initialMode: "login" | "signup";
  googleEnabled: boolean;
}

export function AuthForm({ initialMode, googleEnabled }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/explore";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    try {
      if (mode === "signup") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not create account.");
          return;
        }

        const loginRes = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });
        if (loginRes?.error) {
          toast.success("Account created! Please sign in.");
          setMode("login");
          return;
        }
        toast.success("Account created! Let's finish setting up your profile.");
        router.push("/onboarding");
        router.refresh();
      } else {
        const res = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });
        if (res?.error) {
          setError("Invalid email or password.");
          return;
        }
        toast.success("Welcome back!");
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page flex min-h-[calc(100vh-10rem)] items-center justify-center py-12">
      <div className="card-surface w-full max-w-md p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-sm">
            <Compass className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-ink-900 dark:text-slate-100">
            {mode === "login" ? "Welcome back" : "Create your Take a Break account"}
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-slate-400">
            {mode === "login"
              ? "Log in to manage cohorts, wishlists, and group chats."
              : "Join Take a Break and start traveling smarter with cohorts."}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={cn(
              "rounded-lg py-2 text-sm font-semibold transition",
              mode === "signup"
                ? "bg-brand-500 text-white shadow-sm"
                : "text-ink-700 hover:text-ink-900 dark:text-slate-300 dark:hover:text-white"
            )}
          >
            Sign up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={cn(
              "rounded-lg py-2 text-sm font-semibold transition",
              mode === "login"
                ? "bg-brand-500 text-white shadow-sm"
                : "text-ink-700 hover:text-ink-900 dark:text-slate-300 dark:hover:text-white"
            )}
          >
            Log in
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-sm font-medium text-ink-700"
              >
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Taylor"
                className="input-field"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-sm font-medium text-ink-700"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-phone"
                className="mb-1.5 block text-sm font-medium text-ink-700"
              >
                Phone <span className="text-ink-400">(optional)</span>
              </label>
              <input
                id="auth-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="input-field"
              />
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-ink-700"
              >
                Password
              </label>
              {mode === "login" && (
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-brand-600 hover:underline"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                required
                minLength={mode === "signup" ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === "signup" ? "At least 8 characters" : "Enter password"
                }
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        {googleEnabled && (
          <>
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-200 dark:bg-slate-700" />
              <span className="text-xs text-ink-400 dark:text-slate-400">or continue with</span>
              <div className="h-px flex-1 bg-gray-200 dark:bg-slate-700" />
            </div>
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl })}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Google
            </button>
          </>
        )}

        {mode === "login" && (
          <div className="mt-5 rounded-xl bg-brand-50/70 px-3.5 py-2.5 text-xs text-brand-900 dark:border dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-200">
            <span className="font-semibold">Seeded demo account:</span>{" "}
            <code className="font-mono">demo@takeabreak.app</code> /{" "}
            <code className="font-mono">TakeABreakDemo2027!</code>
          </div>
        )}
      </div>
    </div>
  );
}
