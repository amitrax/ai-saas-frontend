import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Head from "next/head";
import { signupAPI } from "@/services/api";
import { EyeIcon, EyeSlashIcon, SparklesIcon, DocumentTextIcon, ChartBarIcon } from "@heroicons/react/24/outline";

export default function Signup() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await signupAPI(form);
      router.push(`/verify-otp?email=${encodeURIComponent(form.email)}`);
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { text: "AI-Powered Chat & Image Generation", icon: SparklesIcon },
    { text: "Professional ATS Resume Builder", icon: DocumentTextIcon },
    { text: "Usage Tracking & Analytics", icon: ChartBarIcon }
  ];

  return (
    <>
      <Head>
        <title>Create Account · NeuroForge AI</title>
      </Head>
      <div className="min-h-screen flex text-white" style={{ background: "var(--c-bg)" }}>
        
        {/* Left Panel */}
        <div className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12 border-r"
          style={{ background: "var(--c-surface-1)", borderColor: "var(--c-border)" }}>
          
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "var(--c-primary)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                </svg>
             </div>
             <span className="text-[15px] font-bold tracking-tight">NeuroForge</span>
          </div>

          <div className="space-y-8 max-w-sm">
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-3">Welcome to your AI journey</h1>
              <p className="text-[14px] leading-relaxed" style={{ color: "var(--c-muted)" }}>
                Harness the power of artificial intelligence. Create stunning images, generate resumes, and work smarter.
              </p>
            </div>
            
            <div className="space-y-4">
              {features.map((f, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                    style={{ background: "var(--c-primary-bg)" }}>
                    <f.icon className="w-3.5 h-3.5" style={{ color: "var(--c-primary)" }} />
                  </div>
                  <span className="text-[13px] font-medium" style={{ color: "var(--c-text)" }}>{f.text}</span>
                </div>
              ))}
            </div>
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
              <h2 className="text-2xl font-bold mb-2">Create an account</h2>
              <p className="text-[13px]" style={{ color: "var(--c-muted)" }}>Sign up to start using NeuroForge AI</p>
            </div>

            {error && (
              <div className="mb-6 p-3.5 rounded-[10px] text-[13px] font-medium border"
                style={{ background: "rgba(239,68,68,0.06)", borderColor: "rgba(239,68,68,0.2)", color: "#f87171" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Jane Doe"
                  className="input"
                />
              </div>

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
                <label className="label">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    placeholder="Min. 6 characters"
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
                {loading ? "Creating account…" : "Create Account"}
              </button>
            </form>

            <p className="mt-8 text-center text-[13px]" style={{ color: "var(--c-muted)" }}>
              Already have an account?{" "}
              <Link href="/login" className="font-semibold transition-colors"
                style={{ color: "var(--c-primary)" }} onMouseOver={e => e.currentTarget.style.opacity = "0.8"} onMouseOut={e => e.currentTarget.style.opacity = "1"}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
