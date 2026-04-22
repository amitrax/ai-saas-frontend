import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import {
  Squares2X2Icon,
  ChatBubbleLeftRightIcon,
  PhotoIcon,
  DocumentTextIcon,
  CheckBadgeIcon,
  ChartBarIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@/utils/cn";

const NAV = [
  { name: "Dashboard",     href: "/dashboard",     icon: Squares2X2Icon },
  { name: "AI Chat",       href: "/chat",           icon: ChatBubbleLeftRightIcon },
  { name: "Image Gen",     href: "/image",          icon: PhotoIcon },
  { name: "Resume Builder",href: "/resume",         icon: DocumentTextIcon },
  { name: "Score Checker", href: "/score-checker",  icon: CheckBadgeIcon },
  { name: "Analytics",     href: "/analytics",      icon: ChartBarIcon },
];

export default function Sidebar() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem("user");
      if (s) setUser(JSON.parse(s));
    } catch {}
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const initial = (user?.name?.[0] ?? "U").toUpperCase();

  return (
    <aside
      className="fixed left-0 top-0 h-screen w-60 flex flex-col z-50 border-r"
      style={{
        background: "var(--c-surface-1)",
        borderColor: "var(--c-border)",
      }}
    >
      {/* Brand */}
      <div className="px-5 py-5 border-b" style={{ borderColor: "var(--c-border)" }}>
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--c-primary)" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <span className="text-[15px] font-bold tracking-tight text-main">NeuroForge</span>
            <span className="block text-[10px] font-medium text-muted">AI Platform</span>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--c-dim)" }}>
          Menu
        </p>
        {NAV.map((item) => {
          const active = router.pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-[9px] text-[13px] font-medium transition-all duration-150 group",
                active
                  ? "text-main"
                  : "text-muted hover:text-main"
              )}
              style={active ? {
                background: "var(--c-primary-bg)",
                color: "var(--c-text)",
                border: "1px solid var(--c-primary-bd)",
              } : {}}
            >
              <item.icon
                className={cn("w-[18px] h-[18px] flex-shrink-0 transition-colors", active ? "text-primary" : "text-muted group-hover:text-main")}
              />
              {item.name}
              {active && (
                <div className="ml-auto w-1 h-1 rounded-full bg-indigo-400 flex-shrink-0" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t space-y-1" style={{ borderColor: "var(--c-border)" }}>
        <Link
          href="/profile"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-[9px] text-[13px] font-medium transition-all duration-150",
            router.pathname === "/profile"
              ? "text-main bg-white/[0.05] border border-white/[0.08]"
              : "text-muted hover:text-main"
          )}
        >
          <UserCircleIcon className="w-[18px] h-[18px] flex-shrink-0 text-gray-600" />
          Profile
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[9px] text-[13px] font-medium text-gray-500 hover:text-red-400 hover:bg-red-500/[0.06] transition-all duration-150"
        >
          <ArrowRightOnRectangleIcon className="w-[18px] h-[18px] flex-shrink-0" />
          Sign out
        </button>

        {/* User pill */}
        <Link href="/profile" className="mt-2 flex items-center gap-3 px-3 py-3 rounded-[9px] hover:bg-white/[0.04] transition-all group">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
            style={{ background: "var(--c-primary)" }}
          >
            {initial}
          </div>
          <div className="overflow-hidden">
            <p className="text-[12px] font-semibold truncate leading-none mb-0.5 text-main">
              {user?.name ?? "—"}
            </p>
            <p className="text-[10px] capitalize text-muted">
              {user?.plan ?? "free"} plan
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
