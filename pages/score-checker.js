import { useState, useRef, useCallback } from "react";
import Head from "next/head";
import Layout from "@/components/Layout";
import { atsScoreAPI } from "@/services/api";
import {
  CloudArrowUpIcon,
  ShieldCheckIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  LightBulbIcon,
  SparklesIcon,
  DocumentArrowUpIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";
import FileUpload from "@/components/FileUpload";

// ── Score ring ─────────────────────────────────────────────────────────────────
function ScoreRing({ score }) {
  const r = 48;
  const c = 2 * Math.PI * r;
  const offset = c - (c * Math.min(score, 100)) / 100;
  const color = score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444";
  return (
    <div className="relative w-28 h-28 flex-shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 112 112">
        <circle cx="56" cy="56" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="9" />
        <motion.circle cx="56" cy="56" r={r} fill="none"
          stroke={color} strokeWidth="9" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-white">{score}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--c-muted)" }}>/100</span>
      </div>
    </div>
  );
}

// ── Keyword chip ───────────────────────────────────────────────────────────────
function KwChip({ text, type }) {
  const styles = {
    matched: "badge-success",
    missing: "badge-danger",
  };
  return <span className={`badge ${styles[type]} py-1 px-2.5 text-[11px]`}>{text}</span>;
}

// ── Result section wrapper ────────────────────────────────────────────────────
function ResultSection({ icon: Icon, title, count, variant = "default", children }) {
  const variants = {
    success: { iconColor: "#34d399", iconBg: "rgba(16,185,129,0.1)" },
    danger:  { iconColor: "#f87171", iconBg: "rgba(239,68,68,0.1)" },
    primary: { iconColor: "#818cf8", iconBg: "rgba(99,102,241,0.1)" },
    warning: { iconColor: "#fbbf24", iconBg: "rgba(245,158,11,0.1)" },
    default: { iconColor: "var(--c-muted)", iconBg: "rgba(255,255,255,0.06)" },
  };
  const v = variants[variant];
  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: v.iconBg }}>
          <Icon className="w-3.5 h-3.5" style={{ color: v.iconColor }} />
        </div>
        <span className="text-[13px] font-semibold text-white">{title}</span>
        {count != null && (
          <span className="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full"
            style={{ background: "rgba(255,255,255,0.06)", color: "var(--c-muted)" }}>
            {count}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export default function ScoreChecker() {
  const [fileUrl, setFileUrl] = useState(null);
  const [jd,      setJd]      = useState("");
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const analyze = async () => {
    if (!fileUrl) { setError("Please upload a resume file."); return; }
    setError(""); setLoading(true); setResult(null);
    try {
      const payload = { file_url: fileUrl };
      if (jd.trim()) payload.job_description = jd.trim();
      const r = await atsScoreAPI(payload);
      setResult(r.data.data);
    } catch (e) {
      setError(e.response?.data?.message || "Analysis failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <>
      <Head>
        <title>ATS Score Checker · NeuroForge AI</title>
        <meta name="description" content="Upload your resume and get an instant ATS score." />
      </Head>
      <Layout title="ATS Score Checker">
        <div className="flex flex-col xl:flex-row gap-5 min-h-[calc(100vh-8rem)] xl:h-[calc(100vh-9rem)]">

          {/* ═══ Left: Upload ═══ */}
          <div className="xl:w-[40%] flex flex-col gap-4 overflow-y-auto w-full">

            {/* Drop zone using new component */}
            <FileUpload 
              accept=".pdf,.docx,.doc" 
              onUploadSuccess={(data) => setFileUrl(data.file_url)} 
            />

            {/* Job description */}
            <div className="card p-4 space-y-2">
              <label className="label">
                Job Description
                <span className="text-[10px] font-normal normal-case ml-1.5" style={{ color: "var(--c-dim)" }}>
                  optional — improves accuracy
                </span>
              </label>
              <textarea
                value={jd} onChange={e => setJd(e.target.value)} rows={6}
                className="w-full text-[13px] rounded-[9px] px-3.5 py-2.5 border outline-none transition-all focus:border-indigo-500/50 placeholder-[#334155]"
                style={{ background: "var(--c-surface-2)", borderColor: "var(--c-border)", color: "var(--c-text)", resize: "none" }}
                placeholder="Paste the job description to get keyword match analysis…"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-[9px] border text-[13px] text-red-400"
                style={{ background: "rgba(239,68,68,0.06)", borderColor: "rgba(239,68,68,0.2)" }}>
                <XCircleIcon className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}

            <button onClick={analyze} disabled={loading || !fileUrl} className="btn-primary w-full py-3 text-[14px]">
              {loading
                ? <ArrowPathIcon className="w-4 h-4 animate-spin" />
                : <ShieldCheckIcon className="w-4 h-4" />}
              {loading ? "Analyzing…" : "Run ATS Analysis"}
            </button>
          </div>

          {/* ═══ Right: Results ═══ */}
          <div className="xl:flex-1 border rounded-[14px] overflow-hidden flex flex-col"
            style={{ background: "var(--c-surface-1)", borderColor: "var(--c-border)" }}>

            <div className="flex items-center gap-2 px-5 py-3 border-b shrink-0"
              style={{ borderColor: "var(--c-border)" }}>
              <ChartBarIcon className="w-4 h-4" style={{ color: "var(--c-muted)" }} />
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--c-muted)" }}>
                Analysis Report
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <AnimatePresence mode="wait">

                {loading && (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="h-full flex flex-col items-center justify-center gap-4 text-center">
                    <div className="w-12 h-12 rounded-full border-2 border-t-indigo-500 border-white/[0.06] animate-spin" />
                    <p className="text-[14px] font-semibold text-white">Analyzing resume…</p>
                    <p className="text-[12px]" style={{ color: "var(--c-muted)" }}>
                      Extracting text, checking keywords, computing score…
                    </p>
                  </motion.div>
                )}

                {!loading && result && (
                  <motion.div key="result" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="space-y-4">

                    {/* Score summary */}
                    <div className="card p-5 flex flex-col sm:flex-row items-center gap-5">
                      <ScoreRing score={result.score ?? 0} />
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-[15px] font-bold text-white">ATS Score</h3>
                          {result.grade && (
                            <span className={`badge ${
                              result.score >= 80 ? "badge-success" :
                              result.score >= 60 ? "badge-warning" : "badge-danger"
                            }`}>Grade {result.grade}</span>
                          )}
                        </div>
                        <p className="text-[13px]" style={{ color: "var(--c-muted)" }}>
                          {result.summary || "Analysis complete."}
                        </p>
                      </div>
                    </div>

                    {/* Matched keywords */}
                    {result.matched_keywords?.length > 0 && (
                      <ResultSection icon={CheckCircleIcon} title="Matched Keywords"
                        count={result.matched_keywords.length} variant="success">
                        <div className="flex flex-wrap gap-1.5">
                          {result.matched_keywords.map(k => <KwChip key={k} text={k} type="matched" />)}
                        </div>
                      </ResultSection>
                    )}

                    {/* Missing keywords */}
                    {result.missing_keywords?.length > 0 && (
                      <ResultSection icon={XCircleIcon} title="Missing Keywords"
                        count={result.missing_keywords.length} variant="danger">
                        <div className="flex flex-wrap gap-1.5">
                          {result.missing_keywords.map(k => <KwChip key={k} text={k} type="missing" />)}
                        </div>
                      </ResultSection>
                    )}

                    {/* Strengths */}
                    {result.strengths?.length > 0 && (
                      <ResultSection icon={SparklesIcon} title="Strengths" variant="primary">
                        <ul className="space-y-2">
                          {result.strengths.map((s, i) => (
                            <li key={i} className="flex items-start gap-2 text-[13px]"
                              style={{ color: "var(--c-muted)" }}>
                              <div className="w-1 h-1 rounded-full mt-2 flex-shrink-0 bg-indigo-400" />
                              {s}
                            </li>
                          ))}
                        </ul>
                      </ResultSection>
                    )}

                    {/* Suggestions */}
                    {result.suggestions?.length > 0 && (
                      <ResultSection icon={LightBulbIcon} title="Suggestions" variant="warning">
                        <ol className="space-y-2">
                          {(Array.isArray(result.suggestions) ? result.suggestions : [result.suggestions]).map((s, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-[13px]"
                              style={{ color: "var(--c-muted)" }}>
                              <span className="font-bold text-amber-400 flex-shrink-0 text-[12px]">
                                {i + 1}.
                              </span>
                              {s}
                            </li>
                          ))}
                        </ol>
                      </ResultSection>
                    )}

                  </motion.div>
                )}

                {!loading && !result && (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="h-full flex flex-col items-center justify-center gap-3 text-center px-8">
                    <DocumentArrowUpIcon className="w-10 h-10" style={{ color: "var(--c-dim)" }} />
                    <p className="text-[14px] font-semibold text-white">No results yet</p>
                    <p className="text-[13px] max-w-xs" style={{ color: "var(--c-muted)" }}>
                      Upload your resume and click <strong className="text-white">Run ATS Analysis</strong> to get your score.
                    </p>
                    <div className="grid grid-cols-2 gap-2 mt-3 text-left max-w-[220px]">
                      {["ATS Score 0–100", "Keyword analysis", "Missing keywords", "AI suggestions"].map(f => (
                        <div key={f} className="flex items-center gap-2 text-[11px]" style={{ color: "var(--c-muted)" }}>
                          <div className="w-1 h-1 rounded-full bg-emerald-400 flex-shrink-0" />
                          {f}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </div>

        </div>
      </Layout>
    </>
  );
}
