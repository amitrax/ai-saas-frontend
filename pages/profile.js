import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Layout from "@/components/Layout";
import { getProfileAPI, updateNameAPI, updateAvatarAPI, uploadFileAPI } from "@/services/api";
import {
  CheckBadgeIcon,
  PencilIcon,
  ArrowRightOnRectangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChatBubbleLeftRightIcon,
  PhotoIcon,
  DocumentTextIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";

function Sk({ className }) {
  return <div className={`skeleton ${className}`} />;
}

function Alert({ type, msg }) {
  if (!msg) return null;
  const ok = type === "success";
  return (
    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-[13px] font-medium border ${
      ok ? "border-emerald-500/20 text-emerald-400" : "border-red-500/20 text-red-400"
    }`}
    style={{ background: ok ? "rgba(16,185,129,0.06)" : "rgba(239,68,68,0.06)" }}>
      {ok ? <CheckCircleIcon className="w-4 h-4 flex-shrink-0" /> : <XCircleIcon className="w-4 h-4 flex-shrink-0" />}
      {msg}
    </div>
  );
}

function UsageStat({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: color + "18" }}>
        <Icon className="w-4 h-4" style={{ color }} />
      </div>
      <div>
        <p className="text-xl font-bold text-white leading-none">{value ?? 0}</p>
        <p className="text-[11px] mt-0.5" style={{ color: "var(--c-muted)" }}>{label}</p>
      </div>
    </div>
  );
}

function SectionCard({ title, children }) {
  return (
    <div className="card p-6">
      {title && (
        <h2 className="text-[11px] font-semibold uppercase tracking-widest mb-5"
          style={{ color: "var(--c-muted)" }}>
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}

export default function Profile() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [editName, setEditName] = useState(false);
  const [nameVal, setNameVal] = useState("");
  const [nameAlert, setNameAlert] = useState({ type: "", msg: "" });
  const [nameBusy, setNameBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const r = await getProfileAPI();
        setProfile(r.data.data);
        setNameVal(r.data.data.name);
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const saveName = async () => {
    const name = nameVal.trim();
    if (!name || name === profile?.name) { setEditName(false); return; }
    setNameBusy(true); setNameAlert({ type: "", msg: "" });
    try {
      await updateNameAPI({ name });
      setProfile(p => ({ ...p, name }));
      setNameAlert({ type: "success", msg: "Name updated." });
      setEditName(false);
    } catch (e) {
      setNameAlert({ type: "error", msg: e.response?.data?.message || "Failed to update." });
    } finally { setNameBusy(false); }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      alert("File exceeds 20MB size limit.");
      return;
    }
    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await uploadFileAPI(formData);
      const data = res.data.data;
      await updateAvatarAPI({ avatar_url: data.file_url });
      setProfile(p => ({ ...p, avatar_url: data.file_url }));
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...user, avatar_url: data.file_url }));
      window.dispatchEvent(new Event("userUpdated"));
    } catch (err) {
      console.error("Failed to upload avatar", err);
      alert("Failed to upload profile picture.");
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  const usage = profile?.usage ?? {};
  const initial = (profile?.name?.[0] ?? "U").toUpperCase();
  const since = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "—";

  const usageStats = [
    { icon: ChatBubbleLeftRightIcon, label: "AI Chats",        value: usage.chat_count,   color: "#818cf8" },
    { icon: PhotoIcon,               label: "Images Generated",value: usage.image_count,  color: "#f472b6" },
    { icon: DocumentTextIcon,         label: "Resumes Created", value: usage.resume_count, color: "#34d399" },
    { icon: ChartBarIcon,             label: "Scores Checked",  value: usage.score_count,  color: "#fbbf24" },
  ];

  const inputCls = "w-full text-[13px] text-white rounded-[9px] px-3.5 py-2.5 border outline-none transition-all"
    + " focus:border-indigo-500/50";
  const inputStyle = { background: "var(--c-surface-2)", borderColor: "var(--c-border)", color: "var(--c-text)" };

  // Helper for dynamic API base URL for images
  const apiBase = typeof window !== "undefined" ? `http://${window.location.hostname}:5000` : "http://127.0.0.1:5000";

  return (
    <>
      <Head>
        <title>Profile · NeuroForge AI</title>
        <meta name="description" content="Manage your NeuroForge AI account." />
      </Head>
      <Layout title="Profile">
        <div className="max-w-2xl mx-auto flex flex-col gap-5 animate-fade-in">

          {/* Identity */}
          <SectionCard>
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <div 
                className="relative group cursor-pointer w-16 h-16 rounded-2xl flex-shrink-0 flex items-center justify-center overflow-hidden border-2"
                style={{ borderColor: "var(--c-border)", background: "var(--c-primary)" }}
                onClick={() => document.getElementById("avatarUpload").click()}
              >
                {profile?.avatar_url ? (
                  <img 
                    src={`${apiBase}${profile.avatar_url}`} 
                    alt="Avatar" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-2xl font-bold text-white">
                    {loading ? "" : initial}
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14m-7-7h14"/></svg>
                  </div>
                </div>
                {uploadingAvatar && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  </div>
                )}
              </div>
              <input 
                id="avatarUpload" 
                type="file" 
                className="hidden" 
                accept=".jpg,.jpeg,.png" 
                onChange={handleFileSelect} 
              />
              <div className="min-w-0">
                {loading ? (
                  <>
                    <Sk className="h-5 w-40 mb-2" />
                    <Sk className="h-4 w-52" />
                  </>
                ) : (
                  <>
                    <h1 className="text-lg font-bold text-white truncate">{profile?.name}</h1>
                    <p className="text-[13px] truncate" style={{ color: "var(--c-muted)" }}>{profile?.email}</p>
                    <div className="flex items-center flex-wrap gap-2 mt-2">
                      {profile?.is_verified
                        ? <span className="badge badge-success"><CheckBadgeIcon className="w-3 h-3" /> Verified</span>
                        : <span className="badge badge-warning">Unverified</span>
                      }
                      <span className="badge badge-primary capitalize">{profile?.plan ?? "free"} plan</span>
                      <span className="text-[11px]" style={{ color: "var(--c-dim)" }}>Member since {since}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </SectionCard>



          {/* Usage */}
          <SectionCard title="Usage">
            {loading ? (
              <div className="grid grid-cols-2 gap-3">
                {[1,2,3,4].map(i => <Sk key={i} className="h-16" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {usageStats.map(s => <UsageStat key={s.label} {...s} />)}
              </div>
            )}
          </SectionCard>

          {/* Account settings */}
          <SectionCard title="Account">
            <div className="space-y-5">
              {/* Name */}
              <div>
                <label className="label">Display Name</label>
                {editName ? (
                  <div className="flex gap-2">
                    <input
                      autoFocus
                      value={nameVal}
                      onChange={e => setNameVal(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && saveName()}
                      className={inputCls}
                      style={inputStyle}
                    />
                    <button onClick={saveName} disabled={nameBusy} className="btn-primary text-[13px] flex-shrink-0">
                      {nameBusy ? "…" : "Save"}
                    </button>
                    <button onClick={() => { setEditName(false); setNameVal(profile?.name ?? ""); }}
                      className="btn-ghost text-[13px] flex-shrink-0">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-[9px] border"
                    style={{ background: "var(--c-surface-2)", borderColor: "var(--c-border)" }}>
                    <span className="text-[13px] text-white">{loading ? "—" : profile?.name}</span>
                    <button onClick={() => setEditName(true)}
                      className="flex items-center gap-1.5 text-[12px] font-medium ml-3 transition-colors"
                      style={{ color: "var(--c-primary)" }}>
                      <PencilIcon className="w-3.5 h-3.5" /> Edit
                    </button>
                  </div>
                )}
                {nameAlert.msg && <div className="mt-2"><Alert {...nameAlert} /></div>}
              </div>

              {/* Email */}
              <div>
                <label className="label">Email</label>
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-[9px] border"
                  style={{ background: "var(--c-surface-2)", borderColor: "var(--c-border)" }}>
                  <span className="text-[13px] flex-1" style={{ color: "var(--c-muted)" }}>
                    {loading ? "—" : profile?.email}
                  </span>
                  {profile?.is_verified && <CheckBadgeIcon className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                </div>
                <p className="text-[11px] mt-1.5 px-0.5" style={{ color: "var(--c-dim)" }}>Email cannot be changed.</p>
              </div>
            </div>
          </SectionCard>

          {/* Security */}
          <SectionCard title="Security">
            <button onClick={logout}
              className="flex items-center gap-2 text-[13px] font-medium text-red-400/70 hover:text-red-400 transition-colors">
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
              Sign out
            </button>
          </SectionCard>

        </div>
      </Layout>
    </>
  );
}
