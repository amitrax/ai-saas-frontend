import { useState } from "react";
import Head from "next/head";
import Layout from "@/components/Layout";
import { generateResumeAPI } from "@/services/api";
import {
  PlusIcon, TrashIcon, SparklesIcon, ArrowDownTrayIcon,
  UserIcon, AcademicCapIcon, BriefcaseIcon,
  CodeBracketIcon, RocketLaunchIcon, ArrowPathIcon, DocumentTextIcon,
} from "@heroicons/react/24/outline";

// ─── Shared styles ────────────────────────────────────────────────────────────
const inputCls = "w-full text-[13px] text-white rounded-[9px] px-3.5 py-2.5 border outline-none transition-all focus:border-indigo-500/50 placeholder-[#334155]";
const inputStyle = { background: "var(--c-surface-2)", borderColor: "var(--c-border)", color: "var(--c-text)" };

function Field({ label, children }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      {children}
    </div>
  );
}

// ─── Defaults ─────────────────────────────────────────────────────────────────
const id = () => Date.now() + Math.random();
const mkEdu  = () => ({ id: id(), degree: "", institution: "", year: "", gpa: "" });
const mkExp  = () => ({ id: id(), role: "", company: "", duration: "", description: "" });
const mkProj = () => ({ id: id(), name: "", description: "", tech: "" });

// ─── Entry card ──────────────────────────────────────────────────────────────
function EntryCard({ label, onRemove, canRemove, children }) {
  return (
    <div className="rounded-[10px] border p-4 space-y-3"
      style={{ background: "var(--c-surface-2)", borderColor: "var(--c-border)" }}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--c-muted)" }}>{label}</span>
        {canRemove && (
          <button onClick={onRemove}
            className="text-[12px] font-medium transition-colors"
            style={{ color: "var(--c-dim)" }}
            onMouseEnter={e => e.currentTarget.style.color = "#f87171"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--c-dim)"}>
            <TrashIcon className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

// ─── Markdown renderer ────────────────────────────────────────────────────────
function renderMd(md) {
  if (!md) return "";
  // Paper-friendly colours
  return md
    .replace(/^# (.+)$/gm,   '<h1 style="font-size:20px;font-weight:800;color:#111827;letter-spacing:-0.02em;margin:0 0 2px">$1</h1>')
    .replace(/^## (.+)$/gm,  '<h2 style="font-size:12px;font-weight:700;color:#374151;text-transform:uppercase;letter-spacing:0.08em;margin:20px 0 6px;border-bottom:1px solid #e5e7eb;padding-bottom:3px">$2</h2>'.replace('$2','$1'))
    .replace(/^### (.+)$/gm, '<h3 style="font-size:13px;font-weight:600;color:#1f2937;margin:12px 0 4px">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g,'<strong style="color:#111827">$1</strong>')
    .replace(/\*(.+?)\*/g,   '<em style="color:#6b7280">$1</em>')
    .replace(/^- (.+)$/gm,   '<li style="color:#374151;margin:2px 0;font-size:13px">$1</li>')
    .replace(/(<li[^>]*>.*?<\/li>\n?)+/g, m => `<ul style="margin:4px 0 8px 18px;list-style:disc">${m}</ul>`)
    .replace(/\n\n/g,'<br/>')
    .replace(/\n/g,'<br style="display:block;margin:2px 0"/>');
}

// ─── Tab config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: "personal",   label: "Personal",   icon: UserIcon },
  { id: "education",  label: "Education",  icon: AcademicCapIcon },
  { id: "experience", label: "Experience", icon: BriefcaseIcon },
  { id: "skills",     label: "Skills",     icon: CodeBracketIcon },
  { id: "projects",   label: "Projects",   icon: RocketLaunchIcon },
];

export default function ResumePage() {
  const [tab, setTab] = useState("personal");
  const [personal, setPersonal] = useState({ name: "", email: "", phone: "", location: "", summary: "" });
  const [education,  setEducation]  = useState([mkEdu()]);
  const [experience, setExperience] = useState([mkExp()]);
  const [projects,   setProjects]   = useState([]);
  const [skills,     setSkills]     = useState([]);
  const [skillInput, setSkillInput] = useState("");

  const [resume,  setResume]  = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  // Skills
  const addSkill  = () => { const s = skillInput.trim(); if (s && !skills.includes(s)) setSkills(p => [...p, s]); setSkillInput(""); };
  const rmSkill   = s => setSkills(p => p.filter(x => x !== s));
  const skillKey  = e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addSkill(); }};

  // Generate
  const generate = async () => {
    if (!personal.name.trim()) { setError("Name is required."); return; }
    setError(""); setLoading(true); setResume("");
    try {
      const r = await generateResumeAPI({
        personal,
        education: education.filter(e => e.degree || e.institution),
        experience: experience.filter(e => e.role || e.company),
        skills: skills.filter(Boolean),
        projects: projects.filter(p => p.name),
      });
      setResume(r.data.data.resume);
    } catch (e) {
      setError(e.response?.data?.message || "Generation failed. Please try again.");
    } finally { setLoading(false); }
  };

  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([resume], { type: "text/markdown" }));
    a.download = `${(personal.name || "Resume").replace(/\s+/g, "_")}_Resume.md`;
    a.click();
  };

  return (
    <>
      <Head>
        <title>Resume Builder · NeuroForge AI</title>
        <meta name="description" content="Build an ATS-optimized resume with AI." />
      </Head>
      <Layout title="Resume Builder">
        <div className="flex flex-col xl:flex-row gap-5 min-h-[calc(100vh-8rem)] xl:h-[calc(100vh-9rem)]">

          {/* ═══ Left: Builder ═══ */}
          <div className="xl:w-[44%] flex flex-col border rounded-[14px] overflow-hidden"
            style={{ background: "var(--c-surface-1)", borderColor: "var(--c-border)" }}>

            {/* Tabs */}
            <div className="flex border-b overflow-x-auto shrink-0"
              style={{ borderColor: "var(--c-border)" }}>
              {TABS.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap transition-all border-b-2 ${
                    tab === t.id
                      ? "border-indigo-500 text-indigo-400"
                      : "border-transparent text-gray-600 hover:text-gray-300"
                  }`}
                >
                  <t.icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              ))}
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">

              {/* Personal */}
              {tab === "personal" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Full Name *">
                      <input className={inputCls} style={inputStyle} value={personal.name}
                        onChange={e => setPersonal(p => ({ ...p, name: e.target.value }))}
                        placeholder="Jane Smith" />
                    </Field>
                    <Field label="Email">
                      <input className={inputCls} style={inputStyle} type="email" value={personal.email}
                        onChange={e => setPersonal(p => ({ ...p, email: e.target.value }))}
                        placeholder="jane@example.com" />
                    </Field>
                    <Field label="Phone">
                      <input className={inputCls} style={inputStyle} value={personal.phone}
                        onChange={e => setPersonal(p => ({ ...p, phone: e.target.value }))}
                        placeholder="+1 555 000 0000" />
                    </Field>
                    <Field label="Location">
                      <input className={inputCls} style={inputStyle} value={personal.location}
                        onChange={e => setPersonal(p => ({ ...p, location: e.target.value }))}
                        placeholder="San Francisco, CA" />
                    </Field>
                  </div>
                  <Field label="Summary (AI will auto-generate if blank)">
                    <textarea className={inputCls} style={{ ...inputStyle, resize: "none" }} rows={3}
                      value={personal.summary}
                      onChange={e => setPersonal(p => ({ ...p, summary: e.target.value }))}
                      placeholder="Senior engineer with 5+ years building…" />
                  </Field>
                </>
              )}

              {/* Education */}
              {tab === "education" && (
                <>
                  {education.map((e, i) => (
                    <EntryCard key={e.id} label={`Entry ${i + 1}`} canRemove={education.length > 1}
                      onRemove={() => setEducation(p => p.filter(x => x.id !== e.id))}>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Degree">
                          <input className={inputCls} style={inputStyle} value={e.degree}
                            onChange={ev => setEducation(p => p.map(x => x.id === e.id ? { ...x, degree: ev.target.value } : x))}
                            placeholder="B.Tech Computer Science" />
                        </Field>
                        <Field label="Institution">
                          <input className={inputCls} style={inputStyle} value={e.institution}
                            onChange={ev => setEducation(p => p.map(x => x.id === e.id ? { ...x, institution: ev.target.value } : x))}
                            placeholder="MIT" />
                        </Field>
                        <Field label="Year">
                          <input className={inputCls} style={inputStyle} value={e.year}
                            onChange={ev => setEducation(p => p.map(x => x.id === e.id ? { ...x, year: ev.target.value } : x))}
                            placeholder="2019–2023" />
                        </Field>
                        <Field label="GPA (optional)">
                          <input className={inputCls} style={inputStyle} value={e.gpa}
                            onChange={ev => setEducation(p => p.map(x => x.id === e.id ? { ...x, gpa: ev.target.value } : x))}
                            placeholder="3.9 / 4.0" />
                        </Field>
                      </div>
                    </EntryCard>
                  ))}
                  <button onClick={() => setEducation(p => [...p, mkEdu()])}
                    className="flex items-center gap-1.5 text-[12px] font-medium transition-colors"
                    style={{ color: "var(--c-primary)" }}>
                    <PlusIcon className="w-3.5 h-3.5" /> Add Entry
                  </button>
                </>
              )}

              {/* Experience */}
              {tab === "experience" && (
                <>
                  {experience.map((e, i) => (
                    <EntryCard key={e.id} label={`Role ${i + 1}`} canRemove={experience.length > 1}
                      onRemove={() => setExperience(p => p.filter(x => x.id !== e.id))}>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Job Title">
                          <input className={inputCls} style={inputStyle} value={e.role}
                            onChange={ev => setExperience(p => p.map(x => x.id === e.id ? { ...x, role: ev.target.value } : x))}
                            placeholder="Senior Developer" />
                        </Field>
                        <Field label="Company">
                          <input className={inputCls} style={inputStyle} value={e.company}
                            onChange={ev => setExperience(p => p.map(x => x.id === e.id ? { ...x, company: ev.target.value } : x))}
                            placeholder="Google" />
                        </Field>
                        <Field label="Duration">
                          <input className={inputCls} style={inputStyle} value={e.duration}
                            onChange={ev => setExperience(p => p.map(x => x.id === e.id ? { ...x, duration: ev.target.value } : x))}
                            placeholder="Jan 2022 – Present" />
                        </Field>
                      </div>
                      <Field label="Key achievements">
                        <textarea className={inputCls} style={{ ...inputStyle, resize: "none" }} rows={3} value={e.description}
                          onChange={ev => setExperience(p => p.map(x => x.id === e.id ? { ...x, description: ev.target.value } : x))}
                          placeholder="Led migration, reducing latency by 40%…" />
                      </Field>
                    </EntryCard>
                  ))}
                  <button onClick={() => setExperience(p => [...p, mkExp()])}
                    className="flex items-center gap-1.5 text-[12px] font-medium transition-colors"
                    style={{ color: "var(--c-primary)" }}>
                    <PlusIcon className="w-3.5 h-3.5" /> Add Role
                  </button>
                </>
              )}

              {/* Skills */}
              {tab === "skills" && (
                <>
                  <Field label="Add skill (Enter or comma)">
                    <div className="flex gap-2">
                      <input className={inputCls} style={inputStyle} value={skillInput}
                        onChange={e => setSkillInput(e.target.value)} onKeyDown={skillKey}
                        placeholder="React, Python, AWS…" />
                      <button onClick={addSkill} className="btn-primary flex-shrink-0 px-4">
                        <PlusIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </Field>
                  <div className="flex flex-wrap gap-2">
                    {skills.length === 0
                      ? <p className="text-[12px]" style={{ color: "var(--c-dim)" }}>No skills added.</p>
                      : skills.map(s => (
                        <span key={s} className="badge badge-primary gap-1.5 py-1 px-3 text-[12px] cursor-default">
                          {s}
                          <button onClick={() => rmSkill(s)} className="opacity-50 hover:opacity-100 transition-opacity text-sm leading-none">×</button>
                        </span>
                      ))
                    }
                  </div>
                </>
              )}

              {/* Projects */}
              {tab === "projects" && (
                <>
                  {projects.length === 0 && (
                    <p className="text-[13px]" style={{ color: "var(--c-muted)" }}>
                      No projects added. Projects make your resume stand out.
                    </p>
                  )}
                  {projects.map((p, i) => (
                    <EntryCard key={p.id} label={`Project ${i + 1}`} canRemove
                      onRemove={() => setProjects(pp => pp.filter(x => x.id !== p.id))}>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Name">
                          <input className={inputCls} style={inputStyle} value={p.name}
                            onChange={e => setProjects(pp => pp.map(x => x.id === p.id ? { ...x, name: e.target.value } : x))}
                            placeholder="NeuroForge AI" />
                        </Field>
                        <Field label="Technologies">
                          <input className={inputCls} style={inputStyle} value={p.tech}
                            onChange={e => setProjects(pp => pp.map(x => x.id === p.id ? { ...x, tech: e.target.value } : x))}
                            placeholder="React, Python, MongoDB" />
                        </Field>
                      </div>
                      <Field label="Description">
                        <textarea className={inputCls} style={{ ...inputStyle, resize: "none" }} rows={2} value={p.description}
                          onChange={e => setProjects(pp => pp.map(x => x.id === p.id ? { ...x, description: e.target.value } : x))}
                          placeholder="Built and launched an AI SaaS with 500+ users…" />
                      </Field>
                    </EntryCard>
                  ))}
                  <button onClick={() => setProjects(p => [...p, mkProj()])}
                    className="flex items-center gap-1.5 text-[12px] font-medium transition-colors"
                    style={{ color: "var(--c-primary)" }}>
                    <PlusIcon className="w-3.5 h-3.5" /> Add Project
                  </button>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="shrink-0 p-4 border-t space-y-2"
              style={{ borderColor: "var(--c-border)" }}>
              {error && <p className="text-[12px] text-red-400">{error}</p>}
              <button onClick={generate} disabled={loading} className="btn-primary w-full py-3 text-[14px]">
                {loading ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <SparklesIcon className="w-4 h-4" />}
                {loading ? "Generating…" : "Generate Resume"}
              </button>
            </div>
          </div>

          {/* ═══ Right: Preview ═══ */}
          <div className="xl:flex-1 flex flex-col border rounded-[14px] overflow-hidden"
            style={{ borderColor: "var(--c-border)" }}>

            {/* Preview bar */}
            <div className="flex items-center justify-between px-5 py-3 border-b shrink-0"
              style={{ background: "var(--c-surface-1)", borderColor: "var(--c-border)" }}>
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wider ml-2"
                  style={{ color: "var(--c-muted)" }}>
                  ATS Preview
                </span>
              </div>
              {resume && (
                <button onClick={download} className="btn-ghost text-[12px]">
                  <ArrowDownTrayIcon className="w-3.5 h-3.5" /> Download .md
                </button>
              )}
            </div>

            {/* Preview content — paper style */}
            <div className="flex-1 overflow-y-auto" style={{ background: "#f8fafc" }}>
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center gap-4 text-center px-8">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: "var(--c-primary)" }}>
                    <SparklesIcon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-[14px] font-semibold text-gray-700">Generating your resume…</p>
                  <p className="text-[12px] text-gray-500">This usually takes 10–20 seconds.</p>
                </div>
              ) : resume ? (
                <div className="max-w-2xl mx-auto px-10 py-10">
                  <div
                    style={{ fontFamily: "Georgia, 'Times New Roman', serif", lineHeight: 1.7 }}
                    dangerouslySetInnerHTML={{ __html: renderMd(resume) }}
                  />
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-8">
                  <DocumentTextIcon className="w-10 h-10 text-gray-300" />
                  <p className="text-[14px] font-semibold text-gray-500">Live Preview</p>
                  <p className="text-[12px] text-gray-400 max-w-xs">
                    Fill in your details and click <strong>Generate Resume</strong> to see your AI-crafted resume here.
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>
      </Layout>
    </>
  );
}
