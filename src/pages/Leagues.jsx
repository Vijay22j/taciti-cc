import React from "react";
import { ExternalLink, CalendarDays, Users2, BarChart3 } from "lucide-react";
import { leagues } from "../data/leagues";

export default function Leagues() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Leagues</h1>
          <p className="text-white/60 text-sm">
            FriendlyCup Dallas · City of Frisco Cricket · LECA
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {leagues.map((l) => (
          <article key={l.id} className="card overflow-hidden">
            <div className="h-1" style={{ backgroundColor: l.color }}></div>
            <div className="card-body">
              <div className="flex items-start gap-4">
                <img
                  src={l.logo}
                  alt={`${l.name} logo`}
                  className="w-16 h-16 rounded-xl object-contain border border-white/10 bg-white/5 p-2"
                />
                <div className="flex-1">
                  <div className="text-lg font-semibold">{l.name}</div>
                  <div className="text-white/60 text-sm">Season {l.season}</div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-white/70">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5">
                      <CalendarDays className="w-4 h-4 text-brand-400" />{" "}
                      Matches
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5">
                      <Users2 className="w-4 h-4 text-brand-400" /> Players
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5">
                      <BarChart3 className="w-4 h-4 text-brand-400" /> Stats
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={l.siteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn"
                      title="Open official league site"
                    >
                      <ExternalLink className="w-4 h-4" /> League Site
                    </a>
                    <button
                      className="btn btn-primary"
                      title="Manage in Admin (later)"
                    >
                      Open in Admin
                    </button>
                    <button className="btn" title="View Stats (later)">
                      View Stats
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
