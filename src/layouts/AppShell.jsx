import React from "react";
import { NavLink, Outlet, Link } from "react-router-dom";

export default function AppShell() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#0b1422]/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src="/brand/logo.png" alt="Taciti CC" className="h-8 w-auto" />
            <span className="font-semibold tracking-wide text-white">
              Taciti Cricket Club
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `navlink ${isActive ? "navlink-active" : ""}`
              }
            >
              Club
            </NavLink>
            <NavLink
              to="/leagues"
              className={({ isActive }) =>
                `navlink ${isActive ? "navlink-active" : ""}`
              }
            >
              Leagues
            </NavLink>
            <NavLink
              to="/media"
              className={({ isActive }) =>
                `navlink ${isActive ? "navlink-active" : ""}`
              }
            >
              Media
            </NavLink>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `navlink ${isActive ? "navlink-active" : ""}`
              }
            >
              Admin
            </NavLink>
            <NavLink
              to="/rsvp"
              className={({ isActive }) =>
                `navlink ${isActive ? "navlink-active" : ""}`
              }
            >
              RSVP
            </NavLink>
          </nav>
        </div>
      </header>

      {/* Page container */}
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 text-xs text-white/50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          © Taciti Cricket Club · Built for the love of cricket 🏏
        </div>
      </footer>
    </div>
  );
}
