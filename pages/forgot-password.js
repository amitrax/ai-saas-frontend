import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { forgotPasswordAPI } from "@/services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleForgot = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await forgotPasswordAPI({ email });
      setSuccess(res.data.message || "If an account exists, a reset link was sent.");
      setEmail("");
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Forgot Password - NeuralForge</title>
      </Head>
      <div className="min-h-screen flex items-center justify-center bg-gray-950 p-4">
        <div className="max-w-md w-full bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
              Reset Password
            </h1>
            <p className="text-gray-400 mt-3 text-sm">
              Enter your email and we'll send you a link to reset your password.
            </p>
          </div>

          {(error || success) && (
            <div
              className={`p-4 mb-6 rounded-xl border text-sm ${
                error
                  ? "bg-red-500/10 border-red-500/30 text-red-400"
                  : "bg-green-500/10 border-green-500/30 text-green-400"
              }`}
            >
              {error || success}
            </div>
          )}

          <form onSubmit={handleForgot} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="you@email.com"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium rounded-xl transition-all shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50"
            >
              {loading ? "Sending Link..." : "Send Reset Link"}
            </button>
          </form>

          <div className="mt-8 text-center pt-6 border-t border-gray-800/60">
            <Link href="/login" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
