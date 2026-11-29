"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, CheckCircle2, Loader2 } from "lucide-react";
import BetaVerification from "./BetaVerification";

const EASE = [0.22, 1, 0.36, 1] as const;
type Status = "idle" | "loading" | "success" | "error";

export default function BetaModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const [device, setDevice] = useState<"android" | "both">("android");
  const [status, setStatus] = useState<Status>("idle");
  const [emailError, setEmailError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 300);
      setStatus("idle");
      setEmail("");
      setTurnstileToken("");
      setEmailError("");
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setEmailError("Please enter your email address.");
      inputRef.current?.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("That doesn't look like a valid email.");
      inputRef.current?.focus();
      return;
    }
    setEmailError("");
    if (status === "loading" || !turnstileToken) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/beta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), platform: device, turnstileToken }),
      });
      const result = await res.json();
      if (!res.ok || result.success !== true) throw new Error("Failed");
      setStatus("success");
    } catch {
      setStatus("error");
      setTurnstileToken("");
      setVerificationAttempt((value) => value + 1);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.99 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="fixed left-1/2 top-1/2 z-[201] w-[calc(100vw-2rem)] max-w-[22rem] max-h-[90dvh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto overflow-x-hidden rounded-2xl border border-white/10 bg-[#0d0718] shadow-2xl"
          >
            <div className="relative p-6">
              {/* Header */}
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                    Get early access
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    Be first to try the Android beta
                  </p>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="ml-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-white/8 hover:text-zinc-300"
                >
                  <X size="0.875rem" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {status === "success" ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="flex flex-col items-center gap-3 py-4 text-center"
                  >
                    <CheckCircle2 size="2rem" className="text-violet-400" />
                    <div>
                      <p className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-white">
                        You&apos;re on the list!
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        We&apos;ll reach out when the beta is ready.
                      </p>
                    </div>
                    <button
                      onClick={onClose}
                      className="mt-2 rounded-full px-5 py-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
                    >
                      Done
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4"
                  >
                    {/* Email */}
                    <div className="flex flex-col gap-1">
                      <input
                        ref={inputRef}
                        type="email"
                        aria-label="Email address"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (emailError) setEmailError("");
                        }}
                        placeholder="your@email.com"
                        className={`w-full rounded-xl border px-4 py-2.5 text-sm text-white placeholder:text-zinc-400 bg-white/5 outline-none transition-all ${
                          emailError
                            ? "border-rose-500/40"
                            : "border-white/8 focus:border-violet-500/40"
                        }`}
                      />
                      <AnimatePresence>
                        {emailError && (
                          <motion.p
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="text-xs text-rose-400"
                          >
                            {emailError}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Platform */}
                    <div className="flex gap-2">
                      {(
                        [
                          { value: "android", label: "Android" },
                          { value: "both", label: "Android + iOS" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setDevice(opt.value)}
                          className={`flex-1 rounded-xl border py-2 text-xs font-medium transition-all ${
                            device === opt.value
                              ? "border-violet-500/40 bg-violet-500/15 text-violet-300"
                              : "border-white/8 text-zinc-500 hover:text-zinc-300"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {status === "error" && (
                      <p className="text-xs text-rose-400">
                        Something went wrong — please try again.
                      </p>
                    )}

                    <BetaVerification key={verificationAttempt} onToken={setTurnstileToken} />

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={status === "loading" || !turnstileToken}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
                    >
                      {status === "loading" ? (
                        <><Loader2 size="0.875rem" className="animate-spin" /> Submitting…</>
                      ) : (
                        "Request Access"
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
