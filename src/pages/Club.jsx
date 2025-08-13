import React from "react";
import {
  CalendarDays,
  Users,
  BarChart3,
  Images,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Club() {
  return (
    <div className="space-y-6">
      {/* hero */}
      <section className="card overflow-hidden">
        <div className="h-1 bg-brand-500"></div>
        <div className="card-body flex flex-col md:flex-row gap-6 items-center">
          <img
            src="/brand/logo.png"
            alt="Taciti CC"
            className="w-24 h-24 rounded-xl border border-white/10 bg-white/5 p-2"
          />
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold">
              Taciti Cricket Club
            </h1>
            <p className="text-white/70 mt-1">
              Multi‑league Dallas cricket club. Track availability, matches,
              stats & celebrate our moments.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/leagues" className="btn btn-primary">
                <CalendarDays className="w-4 h-4" /> Leagues
              </Link>
              <Link to="/rsvp" className="btn">
                <Users className="w-4 h-4" /> RSVP
              </Link>
              <Link to="/media" className="btn">
                <Images className="w-4 h-4" /> Media
              </Link>
              <Link to="/admin" className="btn">
                <ExternalLink className="w-4 h-4" /> Admin
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* quick stats (placeholder) */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="card">
          <div className="card-header">This Week</div>
          <div className="card-body flex items-center justify-between">
            <div>
              <div className="text-2xl font-semibold">0 Matches</div>
              <div className="text-white/60 text-sm">Add in Admin</div>
            </div>
            <CalendarDays className="w-8 h-8 text-brand-400" />
          </div>
        </div>
        <div className="card">
          <div className="card-header">Players</div>
          <div className="card-body flex items-center justify-between">
            <div>
              <div className="text-2xl font-semibold">15</div>
              <div className="text-white/60 text-sm">Demo players loaded</div>
            </div>
            <Users className="w-8 h-8 text-brand-400" />
          </div>
        </div>
        <div className="card">
          <div className="card-header">Stats</div>
          <div className="card-body flex items-center justify-between">
            <div>
              <div className="text-2xl font-semibold">0 imported</div>
              <div className="text-white/60 text-sm">CricClubs import soon</div>
            </div>
            <BarChart3 className="w-8 h-8 text-brand-400" />
          </div>
        </div>
      </section>
    </div>
  );
}
