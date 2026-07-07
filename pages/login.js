import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Head from "next/head";
import { loginAPI, googleLoginAPI } from "@/services/api";
import { EyeIcon, EyeSlashIcon, CheckCircleIcon } from "@heroicons/react/24/outline";

// Official Google "G" logo SVG
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M17.64 9.2045c0-.6381-.0573-1.2518-.1636-1.8409H9v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9087c1.7018-1.5668 2.6836-3.874 2.6836-6.615z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.4673-.8059 5.9564-2.1805l-2.9087-2.2581c-.8059.54-1.8368.8591-3.0477.8591-2.3441 0-4.3282-1.5831-5.036-3.7104H.9574v2.3318C2.4382 15.9832 5.4818 18 9 18z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.71C3.7845 10.17 3.6818 9.5932 3.6818 9s.1027-1.17.2822-1.71V4.9582H.9574C.3477 6.1731 0 7.5477 0 9s.3477 2.8268.9574 4.0418L3.964 10.71z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5813-2.5814C13.4632.8918 11.4259 0 9 0 5.4818 0 2.4382 2.0168.9574 4.9582L3.964 7.29C4.6718 5.1627 6.6559 3.5795 9 3.5795z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (router.query.registered) setRegistered(true);
    if (router.query.verified) setVerified(true);
    // Show error coming back from Google OAuth callback
    if (router.query.error) setError(decodeURIComponent(router.query.error));
    const token = localStorage.getItem("token");
    if (token) router.push("/dashboard");
  }, [router]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await loginAPI(form);
      const { token, user } = res.data.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      router.push("/dashboard");
    } catch (err) {
      const errMessage = err.response?.data?.message || "Login failed. Please try again.";
      setError(errMessage);
      if (err.response?.status === 403) {
        setTimeout(() => {
          router.push(`/verify-otp?email=${encodeURIComponent(form.email)}`);
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setGoogleLoading(true);
    setError("");
    // This redirects the browser to Google's official login page via our backend.
    // Google handles all authentication, including 2FA, passkeys, and security prompts.
    googleLoginAPI();
    // Keep loading state — browser will navigate away
  };

  return (
    <>
      <Head>
        <title>Sign In · NeuroForge AI</title>
      </Head>
      <div className="min-h-screen flex text-white" style={{ background: "var(--c-bg)" }}>
        
        {/* Left Panel */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 border-r"
          style={{ background: "var(--c-surface-1)", borderColor: "var(--c-border)" }}>
          
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "var(--c-primary)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                </svg>
             </div>
             <span className="text-[15px] font-bold tracking-tight">NeuroForge</span>
          </div>

          <div className="space-y-6 max-w-sm">
            <h1 className="text-3xl font-bold tracking-tight">Welcome back to your AI workspace</h1>
            <p className="text-sm" style={{ color: "var(--c-muted)" }}>
              Sign in to continue chatting, generating images, and building your professional resume.
            </p>
          </div>

          <div className="text-[12px]" style={{ color: "var(--c-dim)" }}>
            © {new Date().getFullYear()} NeuroForge AI. All rights reserved.
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 md:px-24 xl:px-32 relative">
          <div className="w-full max-w-sm mx-auto animate-fade-in">
            
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center gap-3 mb-10">
               <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "var(--c-primary)" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                  </svg>
               </div>
               <span className="text-[15px] font-bold tracking-tight">NeuroForge</span>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-2">Sign in</h2>
              <p className="text-[13px]" style={{ color: "var(--c-muted)" }}>Enter your details below to access your account</p>
            </div>

            {verified && (
              <div className="mb-6 p-3.5 rounded-[10px] text-[13px] font-medium border flex items-center gap-2"
                style={{ background: "rgba(16,185,129,0.06)", borderColor: "rgba(16,185,129,0.2)", color: "#34d399" }}>
                <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
                Email verified. You can now sign in.
              </div>
            )}

            {registered && (
              <div className="mb-6 p-3.5 rounded-[10px] text-[13px] font-medium border flex items-center gap-2"
                style={{ background: "rgba(16,185,129,0.06)", borderColor: "rgba(16,185,129,0.2)", color: "#34d399" }}>
                <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
                Account created. Please check your email for OTP, then sign in.
              </div>
            )}

            {error && (
              <div className="mb-6 p-3.5 rounded-[10px] text-[13px] font-medium border"
                style={{ background: "rgba(239,68,68,0.06)", borderColor: "rgba(239,68,68,0.2)", color: "#f87171" }}>
                {error}
              </div>
            )}

            {/* ── Google Sign-In Button ───────────────────────────────────────── */}
            <button
              id="google-signin-btn"
              type="button"
              onClick={handleGoogleLogin}
              disabled={googleLoading || loading}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-[10px] border font-medium text-[13px] transition-all duration-200 mb-5"
              style={{
                background: googleLoading ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.06)",
                borderColor: "var(--c-border)",
                color: "var(--c-text)",
                cursor: googleLoading || loading ? "not-allowed" : "pointer",
                opacity: googleLoading || loading ? 0.7 : 1,
              }}
              onMouseOver={e => {
                if (!googleLoading && !loading) {
                  e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                }
              }}
              onMouseOut={e => {
                e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                e.currentTarget.style.borderColor = "var(--c-border)";
              }}
            >
              {googleLoading ? (
                <>
                  <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeOpacity="0.3"/>
                    <path d="M12 3a9 9 0 019 9" strokeLinecap="round"/>
                  </svg>
                  <span>Redirecting to Google…</span>
                </>
              ) : (
                <>
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            {/* ── Divider ────────────────────────────────────────────────────── */}
            <div className="flex items-center gap-4 mb-5">
              <div className="flex-1 h-px" style={{ background: "var(--c-border)" }} />
              <span className="text-[11px] font-medium" style={{ color: "var(--c-dim)" }}>or continue with email</span>
              <div className="flex-1 h-px" style={{ background: "var(--c-border)" }} />
            </div>

            {/* ── Email / Password Form ──────────────────────────────────────── */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="jane@example.com"
                  className="input"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label !mb-0">Password</label>
                  <Link href="/forgot-password" className="text-[11px] font-medium transition-colors"
                    style={{ color: "var(--c-primary)" }} onMouseOver={e => e.currentTarget.style.opacity = "0.8"} onMouseOut={e => e.currentTarget.style.opacity = "1"}>
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter password"
                    className="input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: "var(--c-muted)" }}
                    onMouseOver={e => e.currentTarget.style.color = "var(--c-text)"}
                    onMouseOut={e => e.currentTarget.style.color = "var(--c-muted)"}
                  >
                    {showPassword ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading || googleLoading} className="btn-primary w-full py-3 mt-2">
                {loading ? "Signing in…" : "Sign In"}
              </button>
            </form>

            <p className="mt-8 text-center text-[13px]" style={{ color: "var(--c-muted)" }}>
              Don't have an account?{" "}
              <Link href="/signup" className="font-semibold transition-colors"
                style={{ color: "var(--c-primary)" }} onMouseOver={e => e.currentTarget.style.opacity = "0.8"} onMouseOut={e => e.currentTarget.style.opacity = "1"}>
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
