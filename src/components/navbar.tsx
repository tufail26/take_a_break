"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Compass,
  Heart,
  LogOut,
  Settings,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./avatar";
import { ThemeToggle } from "./theme-toggle";

interface NotificationRow {
  id: string;
  title: string;
  message: string;
  href: string | null;
  read: boolean;
  createdAt: string;
}

const NAV_ITEMS = [
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/my-cohorts", label: "My Cohorts", icon: Users },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/profile", label: "Profile", icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status !== "authenticated") {
      setNotifications([]);
      return;
    }
    let active = true;
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.notifications) setNotifications(data.notifications);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [status, pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = async () => {
    const res = await fetch("/api/notifications", { method: "PATCH" });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-brand-700 dark:text-brand-400">
              Take a Break
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.slice(0, 3).map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href === "/explore" &&
                  (pathname.startsWith("/destinations") ||
                    pathname.startsWith("/cohorts")));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition",
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                      : "text-ink-700 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {status === "authenticated" && session?.user ? (
              <>
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => setNotifOpen((o) => !o)}
                    aria-label="Notifications"
                    className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-slate-800">
                        <span className="text-sm font-semibold dark:text-slate-100">
                          Notifications
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllRead}
                            className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-slate-800">
                        {notifications.length === 0 ? (
                          <p className="px-4 py-6 text-center text-sm text-ink-500 dark:text-slate-400">
                            You&apos;re all caught up.
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              className={cn(
                                "px-4 py-3 text-sm",
                                !n.read && "bg-brand-50/50 dark:bg-brand-500/10"
                              )}
                            >
                              <p className="font-semibold text-ink-900 dark:text-slate-100">
                                {n.title}
                              </p>
                              <p className="mt-0.5 text-xs text-ink-500 dark:text-slate-400">
                                {n.message}
                              </p>
                              {n.href && (
                                <Link
                                  href={n.href}
                                  onClick={() => setNotifOpen(false)}
                                  className="mt-1 inline-block text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                                >
                                  View →
                                </Link>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-label="Account menu"
                    className="flex items-center gap-2 rounded-full p-1 transition hover:bg-gray-100 dark:hover:bg-slate-800"
                  >
                    <UserAvatar
                      name={session.user.name || "Traveler"}
                      image={session.user.image}
                      size="sm"
                    />
                    <span className="hidden max-w-[120px] truncate pr-2 text-sm font-medium text-ink-900 dark:text-slate-100 lg:inline">
                      {session.user.name}
                    </span>
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-gray-200 bg-white py-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                      <div className="border-b border-gray-100 px-4 py-2.5 dark:border-slate-800">
                        <p className="truncate text-sm font-semibold dark:text-slate-100">
                          {session.user.name}
                        </p>
                        <p className="truncate text-xs text-ink-500 dark:text-slate-400">
                          {session.user.email}
                        </p>
                      </div>
                      <Link
                        href="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink-700 hover:bg-gray-50 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <User className="h-4 w-4" /> Profile
                      </Link>
                      <Link
                        href="/settings"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink-700 hover:bg-gray-50 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Settings className="h-4 w-4" /> Account settings
                      </Link>
                      <Link
                        href="/onboarding/verification"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink-700 hover:bg-gray-50 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <ShieldCheck className="h-4 w-4" /> Verification
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          signOut({ callbackUrl: "/" });
                        }}
                        className="flex w-full items-center gap-2.5 border-t border-gray-100 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:border-slate-800 dark:text-red-400 dark:hover:bg-red-500/10"
                      >
                        <LogOut className="h-4 w-4" /> Log out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-ghost">
                  Log in
                </Link>
                <Link href="/signup" className="btn-primary">
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href === "/explore" &&
                (pathname.startsWith("/destinations") ||
                  pathname.startsWith("/cohorts")));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition",
                  active
                    ? "text-brand-600 dark:text-brand-400"
                    : "text-ink-500 dark:text-slate-400"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
