import React, { useMemo, useState, useEffect } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { Check, Clock, X, CalendarDays, Users } from "lucide-react";

// storage helpers
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const load = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};

const weekKey = (date) => {
  const d = new Date(date);
  const diffToSat = 6 - d.getDay();
  const sat = new Date(d);
  sat.setDate(d.getDate() + diffToSat);
  sat.setHours(0, 0, 0, 0);
  return sat.toISOString().slice(0, 10);
};

export default function RSVP() {
  const CLUB_NAME = "Taciti Cricket Club";
  const [searchParams] = useSearchParams();
  const params = useParams();

  const [players] = useState(() => load("players", []));
  const [availability, setAvailability] = useState(() =>
    load("availability", {})
  ); // week-based
  const [availabilityByMatch, setAvailabilityByMatch] = useState(() =>
    load("availabilityByMatch", {})
  ); // match-based
  const matches = load("matches", []);

  const matchId = params.matchId || null;
  const match = matchId ? matches.find((m) => m.id === matchId) : null;

  const initialWeek = useMemo(() => {
    if (params.week) return params.week;
    if (match) return match.date;
    const urlDate = searchParams.get("date");
    if (urlDate) return weekKey(urlDate);
    const now = new Date();
    const diff = (6 - now.getDay() + 7) % 7;
    const sat = new Date(now);
    sat.setDate(now.getDate() + diff);
    return sat.toISOString().slice(0, 10);
  }, [params.week, match, searchParams]);

  const [wk, setWk] = useState(initialWeek);
  const [playerId, setPlayerId] = useState(searchParams.get("pid") || "");
  const [status, setStatus] = useState("Y");

  useEffect(() => save("availability", availability), [availability]);
  useEffect(
    () => save("availabilityByMatch", availabilityByMatch),
    [availabilityByMatch]
  );

  const submit = () => {
    if (!playerId) {
      alert("Please select your name.");
      return;
    }
    if (matchId) {
      setAvailabilityByMatch((prev) => ({
        ...prev,
        [matchId]: { ...(prev[matchId] || {}), [playerId]: status },
      }));
    } else {
      setAvailability((prev) => ({
        ...prev,
        [wk]: { ...(prev[wk] || {}), [playerId]: status },
      }));
    }
    alert("Thanks! Your availability has been recorded.");
  };

  const weekAvail = availability[wk] || {};
  const matchAvail = (matchId && availabilityByMatch[matchId]) || {};
  const currentAvail = matchId ? matchAvail : weekAvail;

  const noPlayers = players.length === 0;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <header className="flex items-center gap-3 mb-4">
        <CalendarDays className="w-8 h-8" />
        <h1 className="text-2xl md:text-3xl font-bold">{CLUB_NAME} — RSVP</h1>
      </header>

      <div className="bg-white rounded-2xl shadow p-4 max-w-2xl">
        {matchId && match ? (
          <div className="mb-4 p-3 rounded-lg border bg-slate-50 text-sm">
            <div>
              <b>Match:</b> {match.date} — vs {match.opponent} @ {match.ground}{" "}
              (Report {match.reportTime})
            </div>
            <div className="text-slate-600">
              You’re submitting RSVP for this specific match.
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-600">
                Weekend (Saturday)
              </label>
              <input
                type="date"
                value={wk}
                onChange={(e) => setWk(weekKey(e.target.value))}
                className="border rounded-lg px-3 py-2 w-full"
              />
              <p className="text-xs text-slate-500 mt-1">
                This will use week-based availability.
              </p>
            </div>
          </div>
        )}

        <div className="mt-2">
          <label className="text-sm text-slate-600">Your Name</label>
          <div className="relative">
            <Users className="w-4 h-4 absolute left-3 top-3" />
            <select
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              className="border rounded-lg pl-9 pr-3 py-2 w-full"
            >
              <option value="">Select player…</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Don’t see your name? Ask the admin to add you on the Admin page.
          </p>
        </div>

        <div className="mt-4">
          <label className="text-sm text-slate-600">Availability</label>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => setStatus("Y")}
              className={`px-3 py-2 border rounded-lg ${
                status === "Y" ? "bg-green-100 border-green-400" : ""
              }`}
            >
              <Check className="w-4 h-4" /> Yes
            </button>
            <button
              onClick={() => setStatus("M")}
              className={`px-3 py-2 border rounded-lg ${
                status === "M" ? "bg-yellow-100 border-yellow-400" : ""
              }`}
            >
              <Clock className="w-4 h-4" /> Maybe
            </button>
            <button
              onClick={() => setStatus("N")}
              className={`px-3 py-2 border rounded-lg ${
                status === "N" ? "bg-red-100 border-red-400" : ""
              }`}
            >
              <X className="w-4 h-4" /> No
            </button>
          </div>

          <button onClick={submit} className="mt-4 px-4 py-2 border rounded-lg">
            Submit RSVP
          </button>
        </div>

        <div className="mt-6 text-sm text-slate-600">
          <p className="mb-2">
            Current status {matchId ? "for this match" : "for this week"}:
          </p>
          <ul className="space-y-1">
            {players.map((p) => (
              <li key={p.id}>
                <span className="font-medium">{p.name}:</span>{" "}
                {currentAvail[p.id] === "Y"
                  ? "Yes"
                  : currentAvail[p.id] === "M"
                  ? "Maybe"
                  : currentAvail[p.id] === "N"
                  ? "No"
                  : "—"}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <Link to="/" className="text-blue-600 underline">
            Go to Admin
          </Link>
        </div>
      </div>

      {noPlayers && (
        <p className="mt-4 text-sm text-red-600">
          No players found. Admin must add players first.
        </p>
      )}
      {matchId && !match && (
        <p className="mt-4 text-sm text-red-600">
          Match not found. Ask admin to share a valid link.
        </p>
      )}
    </div>
  );
}
