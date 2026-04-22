import { useEffect, useState } from "react";
import Link from "next/link";
import { Bars3Icon, BellIcon, SunIcon, MoonIcon } from "@heroicons/react/24/outline";

export default function Header({ title, onMenuClick }) {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const loadUser = () => {
      try {
        const s = localStorage.getItem("user");
        if (s) setUser(JSON.parse(s));
      } catch {}
    };
    loadUser();
    window.addEventListener("userUpdated", loadUser);
    
    // Initialize theme from storage or default to dark
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);

    return () => window.removeEventListener("userUpdated", loadUser);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  const initial = (user?.name?.[0] ?? "U").toUpperCase();

  return (
    <header
      className="sticky top-0 z-40 h-14 flex items-center justify-between px-6 border-b"
      style={{
        background: theme === "dark" ? "rgba(11,15,25,0.85)" : "rgba(255,255,255,0.85)",
        backdropFilter: "blur(12px)",
        borderColor: "var(--c-border)",
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-black/[0.06] transition-colors"
          style={{ color: "var(--c-muted)" }}
        >
          <Bars3Icon className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-[15px] font-semibold leading-none" style={{ color: "var(--c-text)" }}>{title}</h2>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        <button 
          onClick={toggleTheme}
          className="relative p-2 rounded-lg text-gray-500 hover:text-white hover:bg-black/[0.06] transition-colors"
          style={{ color: "var(--c-muted)" }}
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {theme === "dark" ? <SunIcon className="w-[18px] h-[18px]" /> : <MoonIcon className="w-[18px] h-[18px]" />}
        </button>

        <button className="relative p-2 rounded-lg text-gray-500 hover:text-white hover:bg-black/[0.06] transition-colors" style={{ color: "var(--c-muted)" }}>
          <BellIcon className="w-[18px] h-[18px]" />
          <span
            className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full"
            style={{ background: "var(--c-primary)" }}
          />
        </button>

        <div className="w-px h-5 mx-1" style={{ background: "var(--c-border)" }} />

        <Link href="/profile" className="flex items-center gap-2.5 group">
          {user?.avatar_url ? (
            <img 
              src={`http://${typeof window !== 'undefined' ? window.location.hostname : '127.0.0.1'}:5000${user.avatar_url}`} 
              alt="Avatar" 
              className="w-7 h-7 rounded-lg object-cover" 
            />
          ) : (
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold text-white"
              style={{ background: "var(--c-primary)" }}
            >
              {initial}
            </div>
          )}
          <span className="hidden sm:block text-[13px] font-medium transition-colors" style={{ color: "var(--c-muted)" }}>
            {user?.name?.split(" ")[0] ?? "Account"}
          </span>
        </Link>
      </div>
    </header>
  );
}
