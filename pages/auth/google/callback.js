/**
 * Google OAuth Callback Page
 * ===========================
 * This page receives the redirect from our backend after Google has
 * authenticated the user. The backend sends:
 *   /auth/google/callback?token=...&user_id=...&name=...&email=...&avatar_url=...&plan=...
 *   OR
 *   /auth/google/callback?error=...
 *
 * This page:
 *   1. Reads the query params
 *   2. On success: stores JWT + user in localStorage, redirects to /dashboard
 *   3. On error: redirects to /login?error=...
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";

export default function GoogleAuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState("loading"); // "loading" | "error"
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    // Wait for Next.js to populate router.query
    if (!router.isReady) return;

    const { token, user_id, name, email, avatar_url, plan, error } = router.query;

    // ── Handle OAuth errors ────────────────────────────────────────────────
    if (error) {
      const msg = decodeURIComponent(error);
      setErrorMsg(msg);
      setStatus("error");
      // Redirect to login with error message after a short delay
      setTimeout(() => {
        router.replace(`/login?error=${encodeURIComponent(msg)}`);
      }, 2500);
      return;
    }

    // ── Handle success ─────────────────────────────────────────────────────
    if (token && user_id && email) {
      const user = {
        user_id,
        name:       name || email.split("@")[0],
        email,
        avatar_url: avatar_url || "",
        plan:       plan || "free",
      };

      try {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
      } catch (e) {
        console.error("[Google OAuth] Failed to persist session:", e);
      }

      // Redirect to dashboard
      router.replace("/dashboard");
      return;
    }

    // ── Unexpected state — missing params ──────────────────────────────────
    const fallbackMsg = "Authentication failed. Please try again.";
    setErrorMsg(fallbackMsg);
    setStatus("error");
    setTimeout(() => {
      router.replace(`/login?error=${encodeURIComponent(fallbackMsg)}`);
    }, 2500);
  }, [router.isReady, router.query]);

  return (
    <>
      <Head>
        <title>Signing you in… · NeuroForge AI</title>
      </Head>

      <div
        className="min-h-screen flex flex-col items-center justify-center text-white"
        style={{ background: "var(--c-bg)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--c-primary)" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="text-[16px] font-bold tracking-tight">NeuroForge</span>
        </div>

        {/* Card */}
        <div
          className="w-full max-w-sm mx-auto rounded-2xl border p-8 text-center"
          style={{
            background: "var(--c-surface-1)",
            borderColor: "var(--c-border)",
          }}
        >
          {status === "loading" && (
            <>
              {/* Animated Google logo spinner */}
              <div className="flex items-center justify-center mb-6">
                <div className="relative w-14 h-14">
                  {/* Outer ring */}
                  <svg
                    className="animate-spin absolute inset-0"
                    width="56"
                    height="56"
                    viewBox="0 0 56 56"
                    fill="none"
                  >
                    <circle cx="28" cy="28" r="24" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                    <path
                      d="M28 4a24 24 0 0 1 24 24"
                      stroke="var(--c-primary)"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                  {/* Google G in the center */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg width="22" height="22" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.64 9.2045c0-.6381-.0573-1.2518-.1636-1.8409H9v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9087c1.7018-1.5668 2.6836-3.874 2.6836-6.615z" fill="#4285F4" />
                      <path d="M9 18c2.43 0 4.4673-.8059 5.9564-2.1805l-2.9087-2.2581c-.8059.54-1.8368.8591-3.0477.8591-2.3441 0-4.3282-1.5831-5.036-3.7104H.9574v2.3318C2.4382 15.9832 5.4818 18 9 18z" fill="#34A853" />
                      <path d="M3.964 10.71C3.7845 10.17 3.6818 9.5932 3.6818 9s.1027-1.17.2822-1.71V4.9582H.9574C.3477 6.1731 0 7.5477 0 9s.3477 2.8268.9574 4.0418L3.964 10.71z" fill="#FBBC05" />
                      <path d="M9 3.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5813-2.5814C13.4632.8918 11.4259 0 9 0 5.4818 0 2.4382 2.0168.9574 4.9582L3.964 7.29C4.6718 5.1627 6.6559 3.5795 9 3.5795z" fill="#EA4335" />
                    </svg>
                  </div>
                </div>
              </div>

              <h2 className="text-lg font-semibold mb-2">Completing sign-in…</h2>
              <p className="text-[13px]" style={{ color: "var(--c-muted)" }}>
                Verifying your Google account. You'll be redirected shortly.
              </p>
            </>
          )}

          {status === "error" && (
            <>
              <div className="flex items-center justify-center mb-6">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(239,68,68,0.12)" }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
              </div>

              <h2 className="text-lg font-semibold mb-2">Sign-in failed</h2>
              <p className="text-[13px] mb-4" style={{ color: "#f87171" }}>
                {errorMsg}
              </p>
              <p className="text-[12px]" style={{ color: "var(--c-muted)" }}>
                Redirecting you back to the login page…
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
