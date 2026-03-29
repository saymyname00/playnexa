import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useTheme } from "@/hooks/useTheme";
import { Sun, Moon, Monitor, Menu, X, Gamepad2 } from "lucide-react";
import type { Theme } from "@/lib/theme";

export default function Navbar() {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "A") {
        window.location.href = "/admin";
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const cycleTheme = () => {
    const themes: Theme[] = ["dark", "light", "system"];
    const idx = themes.indexOf(theme);
    setTheme(themes[(idx + 1) % themes.length]);
  };

  const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  const isAdmin = location === "/admin";

  const navLinks = [
    { href: "/store", label: "Store" },
    { href: "/request", label: "Request a Game" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || isAdmin ? "navbar-glass shadow-lg shadow-blue-900/20" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-all">
                <Gamepad2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">PlayNexa</span>
            </div>
          </Link>

          {/* Hide public nav links when on admin page */}
          {!isAdmin && (
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <span
                    className={`text-sm font-medium transition-all duration-200 cursor-pointer hover:text-blue-400 ${
                      location === link.href ? "text-blue-400" : "text-gray-300 light-text-gray"
                    }`}
                  >
                    {link.label}
                  </span>
                </Link>
              ))}
              <button
                onClick={cycleTheme}
                className="glass-btn p-2 rounded-lg hover:scale-110 transition-all duration-200"
                title={`Theme: ${theme}`}
              >
                <ThemeIcon className="w-4 h-4 text-blue-400" />
              </button>
            </div>
          )}

          {/* On admin page: show only theme toggle */}
          {isAdmin && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400 hidden sm:block">Admin Panel</span>
              <button
                onClick={cycleTheme}
                className="glass-btn p-2 rounded-lg hover:scale-110 transition-all duration-200"
                title={`Theme: ${theme}`}
              >
                <ThemeIcon className="w-4 h-4 text-blue-400" />
              </button>
            </div>
          )}

          {/* Mobile: hide hamburger on admin */}
          {!isAdmin && (
            <div className="flex items-center gap-3 md:hidden">
              <button onClick={cycleTheme} className="glass-btn p-2 rounded-lg">
                <ThemeIcon className="w-4 h-4 text-blue-400" />
              </button>
              <button onClick={() => setMenuOpen(!menuOpen)} className="glass-btn p-2 rounded-lg">
                {menuOpen ? <X className="w-5 h-5 text-gray-300" /> : <Menu className="w-5 h-5 text-gray-300" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {!isAdmin && menuOpen && (
        <div className="md:hidden navbar-glass border-t border-white/10 animate-slide-down">
          <div className="px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <div
                  className="block px-4 py-2 rounded-lg text-gray-300 hover:text-blue-400 hover:bg-white/10 transition-all cursor-pointer"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
