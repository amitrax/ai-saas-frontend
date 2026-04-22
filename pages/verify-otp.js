import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { verifyOtpAPI, sendOtpAPI } from "@/services/api";
import {
  ShieldCheckIcon,
  ArrowPathIcon,
  ChevronLeftIcon,
  EnvelopeIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

const RESEND_COOLDOWN = 60; // seconds

export default function VerifyOTP() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const inputRefs = useRef([]);

  // Pre-fill email from query param
  useEffect(() => {
    if (router.query.email) {
      setEmail(decodeURIComponent(router.query.email));
    }
  }, [router.query.email]);

  // Countdown timer for resend
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const otp = digits.join("");

  /** Handle individual digit box typing */
  const handleDigit = (index, value) => {
    const ch = value.replace(/\D/g, "").slice(-1); // only last digit
    const next = [...digits];
    next[index] = ch;
    setDigits(next);
    setError("");

    // Auto-advance
    if (ch && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    // Auto-submit when all filled
    if (ch && index === 5) {
      const fullOtp = next.join("");
      if (fullOtp.length === 6) submitOtp(fullOtp);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        setDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  /** Handle paste — spread across boxes */
  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = [...digits];
    pasted.split("").forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
    if (pasted.length === 6) submitOtp(pasted);
  };

  const submitOtp = async (code) => {
    if (!email) { setError("Email is missing. Go back and try again."); return; }
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await verifyOtpAPI({ email, otp: code });
      setSuccess("Email verified! Redirecting to login…");
      setTimeout(() => router.push("/login?verified=1"), 1800);
    } catch (err) {
      const msg = err.response?.data?.message || "Verification failed. Check your code.";
      setError(msg);
      // Shake & clear boxes on wrong code
      setDigits(["", "", "", "", "", ""]);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (otp.length !== 6) { setError("Enter all 6 digits."); return; }
    submitOtp(otp);
  };

  const handleResend = async () => {
    if (!email) { setError("Enter your email first."); return; }
    setResendLoading(true);
    setError("");
    setSuccess("");

    try {
      await sendOtpAPI({ email });
      setSuccess("A fresh code has been sent to your inbox.");
      setCooldown(RESEND_COOLDOWN);
      setDigits(["", "", "", "", "", ""]);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend. Try again.");
    } finally {
      setResendLoading(false);
    }
  };

  const isComplete = otp.length === 6;

  return (
    <>
      <Head>
        <title>Verify Email | NeuralForge</title>
        <meta name="description" content="Enter your 6-digit verification code to activate your account." />
      </Head>

      <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-gray-950">
        {/* Background glow */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-md w-full relative z-10 animate-fade-in">
          <div
            className="rounded-[2rem] p-10 md:p-12 border shadow-2xl"
            style={{
              background: "linear-gradient(135deg, rgba(19,19,31,0.95) 0%, rgba(26,26,46,0.9) 100%)",
              borderColor: "rgba(255,255,255,0.07)",
              backdropFilter: "blur(20px)",
            }}
          >
            {/* Icon + Title */}
            <div className="text-center mb-10">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg"
                style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)", boxShadow: "0 8px 32px rgba(79,70,229,0.3)" }}
              >
                <ShieldCheckIcon className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Check your email</h1>
              <p className="text-gray-500 mt-2 text-sm leading-relaxed">
                We sent a 6-digit code to
              </p>
              {email && (
                <div className="flex items-center justify-center gap-2 mt-2">
                  <EnvelopeIcon className="w-4 h-4 text-indigo-400" />
                  <span className="text-indigo-400 font-semibold text-sm">{email}</span>
                </div>
              )}
            </div>

            {/* Alert messages */}
            {error && (
              <div className="mb-6 p-4 rounded-xl border text-sm font-medium animate-fade-in"
                style={{ background: "rgba(239,68,68,0.08)", borderColor: "rgba(239,68,68,0.2)", color: "#f87171" }}>
                {error}
              </div>
            )}
            {success && (
              <div className="mb-6 p-4 rounded-xl border text-sm font-medium flex items-center gap-2 animate-fade-in"
                style={{ background: "rgba(16,185,129,0.08)", borderColor: "rgba(16,185,129,0.2)", color: "#34d399" }}>
                <CheckCircleIcon className="w-5 h-5 flex-shrink-0" />
                {success}
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              {/* Email field (editable in case auto-fill failed) */}
              <div className="mb-6">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <EnvelopeIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(""); }}
                    placeholder="your@email.com"
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none transition-all"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                    onFocus={(e) => e.target.style.borderColor = "rgba(99,102,241,0.5)"}
                    onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                  />
                </div>
              </div>

              {/* 6-digit OTP boxes */}
              <div className="mb-8">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
                  Verification Code
                </label>
                <div className="flex gap-3 justify-between" onPaste={handlePaste}>
                  {digits.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => (inputRefs.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={(e) => handleDigit(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      className="w-full aspect-square text-center text-2xl font-black text-white rounded-xl focus:outline-none transition-all"
                      style={{
                        background: d ? "rgba(79,70,229,0.15)" : "rgba(255,255,255,0.04)",
                        border: d
                          ? "2px solid rgba(99,102,241,0.7)"
                          : "2px solid rgba(255,255,255,0.08)",
                        caretColor: "transparent",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "rgba(99,102,241,0.6)";
                        e.target.style.background = "rgba(79,70,229,0.1)";
                      }}
                      onBlur={(e) => {
                        if (!d) {
                          e.target.style.borderColor = "rgba(255,255,255,0.08)";
                          e.target.style.background = "rgba(255,255,255,0.04)";
                        }
                      }}
                      disabled={loading || !!success}
                    />
                  ))}
                </div>
                <p className="text-gray-600 text-xs mt-3 text-center">
                  You can also paste the code directly
                </p>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading || !isComplete || !!success}
                className="w-full py-4 text-white font-bold rounded-2xl transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{
                  background: isComplete && !loading && !success
                    ? "linear-gradient(135deg, #4f46e5, #7c3aed)"
                    : "rgba(79,70,229,0.4)",
                  boxShadow: isComplete ? "0 8px 24px rgba(79,70,229,0.3)" : "none",
                }}
              >
                {loading && <ArrowPathIcon className="w-5 h-5 animate-spin" />}
                {loading ? "Verifying…" : success ? "Verified ✓" : "Verify Email"}
              </button>
            </form>

            {/* Resend + Back */}
            <div className="mt-8 pt-6 border-t flex flex-col items-center gap-4" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
              <div className="text-sm text-gray-500">
                Didn&apos;t receive it?{" "}
                {cooldown > 0 ? (
                  <span className="text-gray-600">
                    Resend in <span className="text-indigo-400 font-bold">{cooldown}s</span>
                  </span>
                ) : (
                  <button
                    onClick={handleResend}
                    disabled={resendLoading || cooldown > 0}
                    className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors disabled:opacity-40"
                  >
                    {resendLoading ? (
                      <span className="flex items-center gap-1">
                        <ArrowPathIcon className="w-3 h-3 animate-spin" /> Sending…
                      </span>
                    ) : (
                      "Resend code"
                    )}
                  </button>
                )}
              </div>

              <Link
                href="/login"
                className="flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-white uppercase tracking-widest transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
