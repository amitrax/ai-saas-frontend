import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Head from "next/head";
import { loginAPI } from "@/services/api";
import { EyeIcon, EyeSlashIcon, CheckCircleIcon } from "@heroicons/react/24/outline";

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (router.query.registered) setRegistered(true);
    if (router.query.verified) setVerified(true);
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

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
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
