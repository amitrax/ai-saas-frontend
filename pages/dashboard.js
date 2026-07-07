import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import Layout from "@/components/Layout";
import { getProfileAPI, getActivityAPI } from "@/services/api";
import {
  ChatBubbleLeftRightIcon,
  PhotoIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ArrowUpRightIcon,
} from "@heroicons/react/24/outline";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";

// ── Skeleton ──────────────────────────────────────────────────────────────────
function Sk({ className }) {
  return <div className={`skeleton ${className}`} />;
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, iconColor, bg, to, loading }) {
  const content = (
    <div
      className="card p-5 flex items-start justify-between hover-scale group cursor-pointer"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--c-muted)" }}>
          {label}
        </p>
        {loading ? (
          <Sk className="h-8 w-16" />
        ) : (
          <p className="text-3xl font-bold text-white">{value ?? 0}</p>
        )}
      </div>
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: bg }}
      >
        <Icon className="w-4 h-4" style={{ color: iconColor }} />
      </div>
    </div>
  );
  return to ? <Link href={to}>{content}</Link> : content;
}

// ── Chart tooltip ─────────────────────────────────────────────────────────────
function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg text-xs border"
      style={{ background: "var(--c-surface-1)", borderColor: "var(--c-border)", color: "var(--c-text)" }}>
      <p style={{ color: "var(--c-muted)" }} className="mb-1">{label}</p>
      <p className="font-semibold">{payload[0].value} requests</p>
    </div>
  );
}

// ── Activity icon map ─────────────────────────────────────────────────────────
const ACT = {
  chat:   { Icon: ChatBubbleLeftRightIcon, color: "#818cf8", bg: "rgba(99,102,241,0.12)" },
  image:  { Icon: PhotoIcon,               color: "#f472b6", bg: "rgba(236,72,153,0.12)" },
  resume: { Icon: DocumentTextIcon,         color: "#34d399", bg: "rgba(16,185,129,0.12)" },
  score:  { Icon: ChartBarIcon,             color: "#fbbf24", bg: "rgba(245,158,11,0.12)" },
};
const PIE_COLORS = ["#6366f1", "#ec4899", "#10b981", "#f59e0b"];

const EMPTY_CHART = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => ({ day: d, requests: 0 }));

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [p, a] = await Promise.all([getProfileAPI(), getActivityAPI()]);
        setProfile(p.data.data);
        setActivity(a.data.data);
      } catch (err) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to connect to the server. Is the backend running on port 5000?";
        setError(msg);
        console.error("[Dashboard] API error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const usage = profile?.usage ?? {};
  const chartData = activity?.chart ?? EMPTY_CHART;
  const feed = activity?.feed ?? [];

  const pieData = [
    { name: "Chat",    value: usage.chat_count   ?? 0 },
    { name: "Images",  value: usage.image_count  ?? 0 },
    { name: "Resumes", value: usage.resume_count ?? 0 },
    { name: "Scores",  value: usage.score_count  ?? 0 },
  ].filter(d => d.value > 0);

  const stats = [
    { label: "AI Chats",         value: usage.chat_count,   icon: ChatBubbleLeftRightIcon, iconColor: "#818cf8", bg: "rgba(99,102,241,0.12)",  to: "/chat" },
    { label: "Images Generated", value: usage.image_count,  icon: PhotoIcon,               iconColor: "#f472b6", bg: "rgba(236,72,153,0.12)",  to: "/image" },
    { label: "Resumes Created",  value: usage.resume_count, icon: DocumentTextIcon,         iconColor: "#34d399", bg: "rgba(16,185,129,0.12)",  to: "/resume" },
    { label: "Scores Checked",   value: usage.score_count,  icon: ChartBarIcon,             iconColor: "#fbbf24", bg: "rgba(245,158,11,0.12)",  to: "/score-checker" },
  ];

  return (
    <>
      <Head>
        <title>Dashboard · NeuroForge AI</title>
        <meta name="description" content="Your NeuroForge AI usage overview." />
      </Head>
      <Layout title="Dashboard">
        {error && (
          <div
            className="mb-4 px-4 py-3 rounded-xl text-sm flex items-start gap-3"
            style={{
              background: "rgba(239,68,68,0.12)",
              border: "1px solid rgba(239,68,68,0.3)",
              color: "#fca5a5",
            }}
          >
            <span className="text-lg leading-none">⚠️</span>
            <div className="flex-1">
              <p className="font-semibold text-red-300 mb-0.5">Failed to load dashboard data</p>
              <p style={{ color: "#fca5a5" }}>{error}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="text-xs font-medium px-3 py-1 rounded-lg flex-shrink-0"
              style={{ background: "rgba(239,68,68,0.2)", color: "#fca5a5" }}
            >
              Retry
            </button>
          </div>
        )}
        <div className="flex flex-col gap-6 animate-fade-in">

          {/* ── Page header ── */}
          <div className="flex items-start justify-between">
            <div>
              {loading ? <Sk className="h-7 w-44 mb-1" /> : (
                <h1 className="text-xl font-bold text-white">
                  {profile?.name ? `Welcome, ${profile.name.split(" ")[0]}` : "Dashboard"}
                </h1>
              )}
              <p className="text-sm mt-0.5" style={{ color: "var(--c-muted)" }}>
                Here's your AI usage summary.
              </p>
            </div>
            <Link
              href="/chat"
              className="btn-primary text-[13px] hidden sm:flex"
            >
              New Chat
              <ArrowUpRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* ── 4 stat cards ── */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {stats.map(s => <StatCard key={s.label} {...s} loading={loading} />)}
          </div>

          {/* ── Charts row ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* Activity chart — 2 cols */}
            <div className="lg:col-span-2 card p-5">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-[14px] font-semibold text-white">7-Day Activity</h3>
                  <p className="text-[12px] mt-0.5" style={{ color: "var(--c-muted)" }}>Daily AI requests this week</p>
                </div>
              </div>
              {loading ? <Sk className="h-48 w-full" /> : (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
                      <defs>
                        <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false}
                        tick={{ fill: "#64748b", fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false}
                        tick={{ fill: "#64748b", fontSize: 11 }} allowDecimals={false} />
                      <Tooltip content={<ChartTip />} cursor={{ stroke: "rgba(255,255,255,0.06)" }} />
                      <Area type="monotone" dataKey="requests"
                        stroke="#6366f1" strokeWidth={2}
                        fillOpacity={1} fill="url(#fill)"
                        dot={false} activeDot={{ r: 4, fill: "#6366f1", strokeWidth: 0 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Feature breakdown pie */}
            <div className="card p-5">
              <h3 className="text-[14px] font-semibold text-white mb-1">Feature Usage</h3>
              <p className="text-[12px] mb-4" style={{ color: "var(--c-muted)" }}>Breakdown by tool</p>

              {loading ? <Sk className="h-40 w-full" /> :
               pieData.length === 0 ? (
                <div className="h-40 flex flex-col items-center justify-center gap-2 text-center">
                  <p className="text-[12px]" style={{ color: "var(--c-dim)" }}>No activity yet</p>
                  <Link href="/chat" className="text-[12px] font-medium" style={{ color: "var(--c-primary)" }}>Start with AI Chat →</Link>
                </div>
              ) : (
                <>
                  <div className="h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%"
                          innerRadius={38} outerRadius={55}
                          paddingAngle={3} dataKey="value">
                          {pieData.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: "var(--c-surface-1)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-1.5 mt-2">
                    {pieData.map((item, i) => (
                      <div key={item.name} className="flex items-center justify-between text-[12px]">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                          <span style={{ color: "var(--c-muted)" }}>{item.name}</span>
                        </div>
                        <span className="font-semibold text-white">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* ── Activity feed ── */}
          <div className="card p-5">
            <h3 className="text-[14px] font-semibold text-white mb-4">Recent Activity</h3>

            {loading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => (
                  <div key={i} className="flex items-center gap-3">
                    <Sk className="w-9 h-9 flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Sk className="h-3 w-3/4" />
                      <Sk className="h-2.5 w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : feed.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[13px]" style={{ color: "var(--c-muted)" }}>No activity yet.</p>
                <Link href="/chat" className="mt-2 inline-block text-[13px] font-medium"
                  style={{ color: "var(--c-primary)" }}>
                  Start with AI Chat →
                </Link>
              </div>
            ) : (
              <div>
                {feed.map((item, i) => {
                  const meta = ACT[item.type] ?? ACT.chat;
                  return (
                    <div key={i} className="flex items-center gap-3 py-2.5 border-b last:border-0"
                      style={{ borderColor: "var(--c-border)" }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: meta.bg }}>
                        <meta.Icon className="w-4 h-4" style={{ color: meta.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-white truncate">{item.label}</p>
                      </div>
                      <span className="text-[11px] flex-shrink-0" style={{ color: "var(--c-muted)" }}>
                        {item.time}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </Layout>
    </>
  );
}
