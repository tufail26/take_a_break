"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Loader2, Plus, Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./avatar";

interface MessageItem {
  id: string;
  body: string;
  createdAt: string;
  user: { id: string; name: string; image: string | null };
}

interface PollItem {
  id: string;
  question: string;
  createdAt: string;
  totalVotes: number;
  userVotedOptionId: string | null;
  options: { id: string; label: string; votes: number }[];
}

interface CohortChatClientProps {
  cohortId: string;
  cohortTitle: string;
  isJoined: boolean;
  isAuthenticated: boolean;
  currentUserId: string | null;
}

export function CohortChatClient({
  cohortId,
  cohortTitle,
  isJoined,
  isAuthenticated,
  currentUserId,
}: CohortChatClientProps) {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [polls, setPolls] = useState<PollItem[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const [showNewPoll, setShowNewPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [creatingPoll, setCreatingPoll] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [mRes, pRes] = await Promise.all([
        fetch(`/api/cohorts/${cohortId}/messages`),
        fetch(`/api/cohorts/${cohortId}/polls`),
      ]);
      if (mRes.ok) {
        const mData = await mRes.json();
        setMessages(mData.messages || []);
      }
      if (pRes.ok) {
        const pData = await pRes.json();
        setPolls(pData.polls || []);
      }
    } catch {
      // ignore transient polling failure
    }
  }, [cohortId]);

  useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    let timer: ReturnType<typeof setInterval> | null = null;

    const poll = async () => {
      if (cancelled || inFlight || document.visibilityState !== "visible") return;
      inFlight = true;
      try {
        await fetchAll();
      } finally {
        inFlight = false;
      }
    };

    const start = () => {
      if (timer !== null) return;
      timer = setInterval(() => {
        void poll();
      }, 12000);
    };

    const stop = () => {
      if (timer === null) return;
      clearInterval(timer);
      timer = null;
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void poll();
        start();
      } else {
        stop();
      }
    };

    void poll();
    if (document.visibilityState === "visible") {
      start();
    }
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [fetchAll]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/cohorts/${cohortId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft.trim() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.message) {
        toast.error(data?.error || "Could not send message.");
        return;
      }
      setMessages((prev) =>
        prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]
      );
      setDraft("");
    } catch {
      toast.error("Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleVote = async (pollId: string, optionId: string) => {
    if (!isJoined) {
      toast.info("Join this cohort to vote in polls.");
      return;
    }
    try {
      const res = await fetch(`/api/cohorts/${cohortId}/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error || "Could not submit vote.");
        return;
      }
      await fetchAll();
      toast.success("Vote recorded!");
    } catch {
      toast.error("Failed to submit vote.");
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!pollQuestion.trim() || cleaned.length < 2) {
      toast.error("Enter a question and at least 2 options.");
      return;
    }
    setCreatingPoll(true);
    try {
      const res = await fetch(`/api/cohorts/${cohortId}/polls`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: pollQuestion.trim(), options: cleaned }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.poll) {
        toast.error(data?.error || "Could not create poll.");
        return;
      }
      setPolls((prev) =>
        prev.some((p) => p.id === data.poll.id) ? prev : [data.poll, ...prev]
      );
      setPollQuestion("");
      setPollOptions(["", ""]);
      setShowNewPoll(false);
      toast.success("Poll created!");
    } catch {
      toast.error("Failed to create poll.");
    } finally {
      setCreatingPoll(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {/* Chat panel */}
      <section className="card-surface flex h-[600px] flex-col overflow-hidden">
        <div className="border-b border-gray-100 px-5 py-4 dark:border-slate-800">
          <h2 className="font-bold text-ink-900 dark:text-slate-100">{cohortTitle} — Group Chat</h2>
          <p className="text-xs text-ink-500 dark:text-slate-400">
            Auto-refreshes every 12 seconds while this tab is open
          </p>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-400 dark:text-slate-500">
              No messages yet. Break the ice!
            </p>
          ) : (
            messages.map((msg) => {
              const mine = msg.user.id === currentUserId;
              return (
                <div
                  key={msg.id}
                  className={cn("flex gap-3", mine && "flex-row-reverse")}
                >
                  <Link href={`/users/${msg.user.id}`}>
                    <UserAvatar
                      name={msg.user.name}
                      image={msg.user.image}
                      size="sm"
                    />
                  </Link>
                  <div className={cn("max-w-[75%]", mine && "text-right")}>
                    <p className="mb-1 text-xs font-medium text-ink-500 dark:text-slate-400">
                      {mine ? "You" : msg.user.name}
                    </p>
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                        mine
                          ? "bg-brand-500 text-white"
                          : "bg-gray-100 text-ink-900 dark:bg-slate-800 dark:text-slate-100"
                      )}
                    >
                      {msg.body}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-gray-100 p-4 dark:border-slate-800">
          {!isAuthenticated ? (
            <div className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm dark:bg-slate-800">
              <span className="text-ink-600 dark:text-slate-300">Sign in to join the conversation.</span>
              <Link
                href={`/login?callbackUrl=/cohorts/${cohortId}/chat`}
                className="btn-primary py-1.5 text-xs"
              >
                Log in
              </Link>
            </div>
          ) : !isJoined ? (
            <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-sm dark:bg-brand-500/15">
              <span className="text-brand-800 dark:text-brand-200">
                Join this cohort to send messages and vote.
              </span>
              <Link
                href={`/cohorts/${cohortId}`}
                className="btn-primary py-1.5 text-xs"
              >
                Join cohort
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message to your travel buddies..."
                className="input-field flex-1"
              />
              <button type="submit" disabled={sending || !draft.trim()} className="btn-primary px-4">
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Polls panel */}
      <aside className="space-y-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-ink-900 dark:text-slate-100">
              <BarChart3 className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              Trip Polls
            </h2>
            {isJoined && (
              <button
                type="button"
                onClick={() => setShowNewPoll((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
              >
                <Plus className="h-3.5 w-3.5" /> New poll
              </button>
            )}
          </div>

          {showNewPoll && (
            <form onSubmit={handleCreatePoll} className="mt-4 space-y-2.5 rounded-xl bg-gray-50 p-3.5 dark:bg-slate-800">
              <input
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder="Dinner spot or day trip question?"
                className="input-field text-xs"
              />
              {pollOptions.map((opt, idx) => (
                <input
                  key={idx}
                  value={opt}
                  onChange={(e) =>
                    setPollOptions((prev) =>
                      prev.map((item, i) => (i === idx ? e.target.value : item))
                    )
                  }
                  placeholder={`Option ${idx + 1}`}
                  className="input-field text-xs"
                />
              ))}
              {pollOptions.length < 5 && (
                <button
                  type="button"
                  onClick={() => setPollOptions((p) => [...p, ""])}
                  className="text-xs font-medium text-brand-600 hover:underline"
                >
                  + Add option
                </button>
              )}
              <button
                type="submit"
                disabled={creatingPoll}
                className="btn-primary w-full py-2 text-xs"
              >
                Create poll
              </button>
            </form>
          )}

          <div className="mt-4 space-y-4">
            {polls.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink-400 dark:text-slate-500">
                No polls yet.
              </p>
            ) : (
              polls.map((poll) => (
                <div key={poll.id} className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                  <p className="text-sm font-semibold text-ink-900 dark:text-slate-100">
                    {poll.question}
                  </p>
                  <div className="mt-3 space-y-2">
                    {poll.options.map((opt) => {
                      const pct =
                        poll.totalVotes > 0
                          ? Math.round((opt.votes / poll.totalVotes) * 100)
                          : 0;
                      const chosen = poll.userVotedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleVote(poll.id, opt.id)}
                          className={cn(
                            "relative w-full overflow-hidden rounded-lg border px-3 py-2 text-left text-xs font-medium transition",
                            chosen
                              ? "border-brand-500 bg-brand-50 text-brand-900 dark:bg-brand-500/20 dark:text-brand-200"
                              : "border-gray-200 bg-white text-ink-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-400"
                          )}
                        >
                          <span
                            className="absolute inset-y-0 left-0 bg-brand-100/70 transition-all dark:bg-brand-500/25"
                            style={{ width: `${pct}%` }}
                          />
                          <span className="relative flex items-center justify-between gap-2">
                            <span>{opt.label}</span>
                            <span className="font-semibold text-ink-500 dark:text-slate-400">
                              {opt.votes} ({pct}%)
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11px] text-ink-400 dark:text-slate-500">
                    {poll.totalVotes} total vote{poll.totalVotes === 1 ? "" : "s"}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}