import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Clock,
  X,
  UserPlus,
  Trash2,
  CalendarDays,
  Users,
  Save,
  Upload,
  Download,
  Filter,
  Star,
  ExternalLink,
  Plus,
  Link as LinkIcon,
  Share2,
  Copy,
} from "lucide-react";
import { Link } from "react-router-dom";

/* ---------- Helpers ---------- */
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
  const day = d.getDay();
  const diffToSat = 6 - day;
  const sat = new Date(d);
  sat.setDate(d.getDate() + diffToSat);
  sat.setHours(0, 0, 0, 0);
  return sat.toISOString().slice(0, 10);
};

const ROLES = ["BAT", "BOWL", "AR", "WK"];
const DEMO_PLAYERS = [
  { id: "p1", name: "Deepak", role: "BAT", rating: 8.1 },
  { id: "p2", name: "Veera", role: "AR", rating: 7.8 },
  { id: "p3", name: "Madhu", role: "BOWL", rating: 7.2 },
  { id: "p4", name: "Mahi", role: "BAT", rating: 8.6 },
  { id: "p5", name: "Ramesh", role: "WK", rating: 7.0 },
  { id: "p6", name: "Senthil", role: "BOWL", rating: 7.4 },
  { id: "p7", name: "Lalit", role: "AR", rating: 7.5 },
  { id: "p8", name: "Praveen", role: "BAT", rating: 7.0 },
  { id: "p9", name: "Amit", role: "BOWL", rating: 7.1 },
  { id: "p10", name: "Kiran", role: "AR", rating: 7.9 },
  { id: "p11", name: "Vijay", role: "BAT", rating: 6.9 },
  { id: "p12", name: "Sanjay", role: "BOWL", rating: 6.8 },
  { id: "p13", name: "Rahul", role: "BAT", rating: 7.3 },
  { id: "p14", name: "Sridhar", role: "WK", rating: 6.7 },
  { id: "p15", name: "Naveen", role: "AR", rating: 7.2 },
];

const genId = () =>
  crypto && crypto.randomUUID
    ? crypto.randomUUID()
    : `id_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export default function Admin() {
  const CLUB_NAME = "Taciti Cricket Club";

  // Players & availability (week-based existing)
  const [players, setPlayers] = useState(() => load("players", DEMO_PLAYERS));
  const [availability, setAvailability] = useState(() =>
    load("availability", {})
  );

  // NEW: availability by match
  const [availabilityByMatch, setAvailabilityByMatch] = useState(() =>
    load("availabilityByMatch", {})
  );

  // Date selection (for week mode)
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    const diff = (6 - now.getDay() + 7) % 7;
    const sat = new Date(now);
    sat.setDate(now.getDate() + diff);
    return sat.toISOString().slice(0, 10);
  });
  const wk = weekKey(selectedDate);

  // Filters
  const [search, setSearch] = useState("");
  const [minRating, setMinRating] = useState(0);

  // NEW: Matches
  const [matches, setMatches] = useState(() => load("matches", [])); // {id, date, opponent, ground, reportTime, notes}
  const [activeMatchId, setActiveMatchId] = useState(() =>
    load("activeMatchId", "")
  );

  // NEW: UI feedback for copied link
  const [copiedPlayerId, setCopiedPlayerId] = useState("");

  // Persist
  useEffect(() => {
    save("players", players);
  }, [players]);
  useEffect(() => {
    save("availability", availability);
  }, [availability]);
  useEffect(() => {
    save("availabilityByMatch", availabilityByMatch);
  }, [availabilityByMatch]);
  useEffect(() => {
    save("matches", matches);
  }, [matches]);
  useEffect(() => {
    save("activeMatchId", activeMatchId);
  }, [activeMatchId]);

  /* ----- Availability setters depending on context (week vs match) ----- */
  const setAvail = (playerId, status) => {
    if (activeMatchId) {
      setAvailabilityByMatch((prev) => ({
        ...prev,
        [activeMatchId]: { ...(prev[activeMatchId] || {}), [playerId]: status },
      }));
    } else {
      setAvailability((prev) => ({
        ...prev,
        [wk]: { ...(prev[wk] || {}), [playerId]: status },
      }));
    }
  };

  // Counts & data source switch
  const weekAvail = availability[wk] || {};
  const matchAvail = availabilityByMatch[activeMatchId] || {};
  const currentAvail = activeMatchId ? matchAvail : weekAvail;

  const statuses = { Y: "Yes", M: "Maybe", N: "No" };

  const filtered = useMemo(
    () =>
      players
        .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
        .filter((p) => p.rating >= minRating),
    [players, search, minRating]
  );

  // Export/Import including matches + both availability maps
  const exportCSV = () => {
    const rows = [
      ["Name", "Role", "Rating", "Availability"],
      ...players.map((p) => [
        p.name,
        p.role,
        p.rating,
        statuses[currentAvail[p.id] || ""] || "",
      ]),
    ];
    const csv = rows
      .map((r) =>
        r.map((x) => `"${String(x).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `availability_${activeMatchId || wk}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJSON = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (Array.isArray(data.players)) setPlayers(data.players);
        if (data.availability) setAvailability(data.availability);
        if (data.availabilityByMatch)
          setAvailabilityByMatch(data.availabilityByMatch);
        if (Array.isArray(data.matches)) setMatches(data.matches);
        if (data.activeMatchId !== undefined)
          setActiveMatchId(data.activeMatchId);
      } catch {
        alert("Invalid JSON");
      }
    };
    reader.readAsText(f);
  };

  const saveJSON = () => {
    const data = {
      players,
      availability,
      availabilityByMatch,
      matches,
      activeMatchId,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taciti_cc_backup_${activeMatchId || wk}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Auto XI (uses currentAvail)
  const bestXI = useMemo(() => {
    const availYes = players
      .filter((p) => currentAvail[p.id] === "Y" || currentAvail[p.id] === "M")
      .sort(
        (a, b) =>
          (currentAvail[b.id] === "Y") - (currentAvail[a.id] === "Y") ||
          b.rating - a.rating
      );

    const team = [];
    const pushIfNotFull = (p) => {
      if (team.length < 11 && !team.some((x) => x.id === p.id)) team.push(p);
    };

    const isWK = (p) => p.role === "WK";
    const isBowl = (p) => p.role === "BOWL" || p.role === "AR";
    const isBat = (p) => p.role === "BAT" || p.role === "AR";

    const wk1 = availYes.find(isWK);
    if (wk1) pushIfNotFull(wk1);
    availYes.filter(isBowl).slice(0, 4).forEach(pushIfNotFull);
    availYes.filter(isBat).slice(0, 5).forEach(pushIfNotFull);
    availYes.forEach(pushIfNotFull);

    return team.slice(0, 11);
  }, [players, currentAvail]);

  const counts = useMemo(() => {
    const all = players.length;
    const y = Object.values(currentAvail).filter((s) => s === "Y").length;
    const m = Object.values(currentAvail).filter((s) => s === "M").length;
    const n = Object.values(currentAvail).filter((s) => s === "N").length;
    return { all, y, m, n };
  }, [players, currentAvail]);

  /* ---------- WhatsApp share helpers ---------- */
  const buildXIShareText = () => {
    const origin = window.location.origin;
    const lines = [];

    const activeMatch = matches.find((m) => m.id === activeMatchId) || null;

    if (activeMatch) {
      lines.push(`Taciti Cricket Club — Match`);
      lines.push(`${activeMatch.date} vs ${activeMatch.opponent}`);
      lines.push(`Ground: ${activeMatch.ground}`);
      lines.push(`Report: ${activeMatch.reportTime}`);
      if (activeMatch.notes) lines.push(`Notes: ${activeMatch.notes}`);
      lines.push("");
      lines.push(`RSVP: ${origin}/rsvp/m/${activeMatch.id}`);
    } else {
      lines.push(`Taciti Cricket Club — Weekend`);
      lines.push(`Week (Sat): ${wk}`);
      lines.push("");
      lines.push(`RSVP: ${origin}/rsvp/${wk}`);
    }

    lines.push("");
    lines.push("Playing XI:");
    bestXI.forEach((p, i) => {
      lines.push(`${i + 1}. ${p.name} (${p.role}) ${p.rating.toFixed(1)}`);
    });

    lines.push("");
    lines.push(
      `Availability — Yes:${counts.y} Maybe:${counts.m} No:${counts.n} / Total:${counts.all}`
    );

    return lines.join("\n");
  };

  const shareWhatsApp = () => {
    const text = buildXIShareText();
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  /* ---------- Matches UI state ---------- */
  const [mOpponent, setMOpponent] = useState("");
  const [mGround, setMGround] = useState("");
  const [mDate, setMDate] = useState(() => wk); // default next Saturday
  const [mTime, setMTime] = useState("08:00");
  const [mNotes, setMNotes] = useState("");

  const addMatch = () => {
    const id = genId();
    const match = {
      id,
      date: mDate,
      opponent: mOpponent.trim(),
      ground: mGround.trim(),
      reportTime: mTime,
      notes: mNotes.trim(),
    };
    setMatches((prev) => [match, ...prev]);
    setActiveMatchId(id);
    setMOpponent("");
    setMGround("");
    setMTime("08:00");
    setMNotes("");
  };

  const removeMatch = (id) => {
    if (!confirm("Delete this match?")) return;
    setMatches((prev) => prev.filter((m) => m.id !== id));
    setAvailabilityByMatch((prev) => {
      const { [id]: _, ...rest } = prev;
      return rest;
    });
    if (activeMatchId === id) setActiveMatchId("");
  };

  const activeMatch = matches.find((m) => m.id === activeMatchId) || null;

  const shareLink = activeMatch
    ? `/rsvp/m/${activeMatch.id}` // match-based link
    : `/rsvp/${wk}`; // week-based fallback

  /* ---------- Build/copy individual RSVP links ---------- */
  const buildPlayerRSVPLink = (playerId) => {
    const origin = window.location.origin;
    if (activeMatchId) {
      return `${origin}/rsvp/m/${activeMatchId}?pid=${encodeURIComponent(
        playerId
      )}`;
    }
    return `${origin}/rsvp/${wk}?pid=${encodeURIComponent(playerId)}`;
  };

  const copyRSVP = async (playerId) => {
    const link = buildPlayerRSVPLink(playerId);
    try {
      await navigator.clipboard.writeText(link);
      setCopiedPlayerId(playerId);
      setTimeout(() => setCopiedPlayerId(""), 2000);
    } catch (e) {
      window.prompt("Copy RSVP link:", link);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <CalendarDays className="w-8 h-8" />
          <h1 className="text-2xl md:text-3xl font-bold">
            {CLUB_NAME} — Weekend Availability
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!activeMatch && (
            <>
              <label className="text-sm">Weekend (Sat): </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border rounded-lg px-2 py-1"
              />
              <button
                onClick={() =>
                  setSelectedDate(new Date().toISOString().slice(0, 10))
                }
                className="px-3 py-1 border rounded-lg"
              >
                Today
              </button>
            </>
          )}
          {activeMatch && (
            <span className="px-2 py-1 text-sm rounded-lg border bg-slate-50">
              Match selected: {activeMatch.date} vs {activeMatch.opponent} @{" "}
              {activeMatch.ground} (Report {activeMatch.reportTime})
            </span>
          )}
          <button
            onClick={saveJSON}
            className="px-3 py-1 border rounded-lg flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Backup
          </button>
          <label className="px-3 py-1 border rounded-lg flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            Import JSON
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={importJSON}
            />
          </label>
          <button
            onClick={exportCSV}
            className="px-3 py-1 border rounded-lg flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>

          {/* RSVP link button */}
          <Link
            to={shareLink}
            className="px-3 py-1 border rounded-lg flex items-center gap-2"
            title="Open the public RSVP page"
          >
            <ExternalLink className="w-4 h-4" /> Open RSVP Page
          </Link>
        </div>
      </header>

      {/* NEW: Match Schedule card */}
      <section className="mt-6 grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow p-4 md:col-span-1">
          <h2 className="text-lg font-semibold mb-2">Match Schedule</h2>
          <div className="grid gap-2">
            <div>
              <label className="text-xs text-slate-500">Date (Saturday)</label>
              <input
                type="date"
                value={mDate}
                onChange={(e) => setMDate(weekKey(e.target.value))}
                className="border rounded-lg px-3 py-2 w-full"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">Opponent</label>
              <input
                value={mOpponent}
                onChange={(e) => setMOpponent(e.target.value)}
                placeholder="e.g., Kingswood CC"
                className="border rounded-lg px-3 py-2 w-full"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">Ground</label>
              <input
                value={mGround}
                onChange={(e) => setMGround(e.target.value)}
                placeholder="e.g., Russel Creek"
                className="border rounded-lg px-3 py-2 w-full"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">Report Time</label>
              <input
                type="time"
                value={mTime}
                onChange={(e) => setMTime(e.target.value)}
                className="border rounded-lg px-3 py-2 w-full"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">Notes (optional)</label>
              <input
                value={mNotes}
                onChange={(e) => setMNotes(e.target.value)}
                placeholder="e.g., colored kit, bring ID"
                className="border rounded-lg px-3 py-2 w-full"
              />
            </div>
            <button
              onClick={addMatch}
              className="mt-2 px-3 py-2 border rounded-lg flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Match
            </button>
          </div>

          <h3 className="text-sm font-semibold mt-5 mb-2">Your Matches</h3>
          <ul className="space-y-2">
            {matches.map((m) => (
              <li
                key={m.id}
                className={`p-2 rounded-lg border ${
                  activeMatchId === m.id ? "border-blue-400 bg-blue-50" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <div className="font-medium">
                      {m.date} — vs {m.opponent}
                    </div>
                    <div className="text-slate-600">
                      @ {m.ground} • Report {m.reportTime}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveMatchId(m.id)}
                      className="px-2 py-1 border rounded-lg text-xs"
                    >
                      Select
                    </button>
                    <Link
                      to={`/rsvp/m/${m.id}`}
                      className="px-2 py-1 border rounded-lg text-xs flex items-center gap-1"
                    >
                      <LinkIcon className="w-3 h-3" />
                      RSVP
                    </Link>
                    <button
                      onClick={() => removeMatch(m.id)}
                      className="p-1 rounded-lg hover:bg-slate-100"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
            {matches.length === 0 && (
              <li className="text-sm text-slate-500">
                No matches yet. Add one above.
              </li>
            )}
          </ul>

          {activeMatchId && (
            <button
              onClick={() => setActiveMatchId("")}
              className="mt-3 px-3 py-2 border rounded-lg text-xs"
            >
              Clear Active Match
            </button>
          )}
        </div>

        {/* Left: Player List & Availability */}
        <div className="md:col-span-2 bg-white rounded-2xl shadow p-4">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="relative grow">
              <input
                placeholder="Search players..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border rounded-xl pl-9 pr-3 py-2"
              />
              <Users className="w-4 h-4 absolute left-3 top-3" />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              <label className="text-sm">Min Rating</label>
              <input
                type="number"
                min={0}
                max={10}
                step={0.1}
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-20 border rounded-lg px-2 py-1"
              />
            </div>
          </div>

          <div className="flex gap-2 text-sm mb-4">
            <span className="px-2 py-1 rounded-full bg-green-100">
              Yes: {counts.y}
            </span>
            <span className="px-2 py-1 rounded-full bg-yellow-100">
              Maybe: {counts.m}
            </span>
            <span className="px-2 py-1 rounded-full bg-red-100">
              No: {counts.n}
            </span>
            <span className="px-2 py-1 rounded-full bg-slate-100">
              Total: {counts.all}
            </span>
            <span className="px-2 py-1 rounded-full bg-slate-100">
              Mode:{" "}
              {activeMatch ? `Match (${activeMatch.date})` : `Week (${wk})`}
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="text-left p-2">Name</th>
                  <th className="text-left p-2">Role</th>
                  <th className="text-left p-2">Rating</th>
                  <th className="text-left p-2">Availability</th>
                  <th className="text-left p-2"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="p-2 font-medium">{p.name}</td>
                    <td className="p-2">
                      <span className="px-2 py-1 rounded-full bg-slate-100 text-xs">
                        {p.role}
                      </span>
                    </td>
                    <td className="p-2 flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      {p.rating.toFixed(1)}
                    </td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setAvail(p.id, "Y")}
                          className={`px-2 py-1 rounded-lg border flex items-center gap-1 ${
                            currentAvail[p.id] === "Y"
                              ? "bg-green-100 border-green-400"
                              : ""
                          }`}
                        >
                          <Check className="w-4 h-4" />
                          Yes
                        </button>
                        <button
                          onClick={() => setAvail(p.id, "M")}
                          className={`px-2 py-1 rounded-lg border flex items-center gap-1 ${
                            currentAvail[p.id] === "M"
                              ? "bg-yellow-100 border-yellow-400"
                              : ""
                          }`}
                        >
                          <Clock className="w-4 h-4" />
                          Maybe
                        </button>
                        <button
                          onClick={() => setAvail(p.id, "N")}
                          className={`px-2 py-1 rounded-lg border flex items-center gap-1 ${
                            currentAvail[p.id] === "N"
                              ? "bg-red-100 border-red-400"
                              : ""
                          }`}
                        >
                          <X className="w-4 h-4" />
                          No
                        </button>
                      </div>
                    </td>
                    <td className="p-2 text-right">
                      <div className="flex items-center gap-2 justify-end">
                        {/* NEW: Copy player-specific RSVP link */}
                        <button
                          onClick={() => copyRSVP(p.id)}
                          className={`px-2 py-1 border rounded-lg text-xs flex items-center gap-1 ${
                            copiedPlayerId === p.id
                              ? "bg-green-100 border-green-400"
                              : ""
                          }`}
                          title="Copy player RSVP link"
                        >
                          {copiedPlayerId === p.id ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          {copiedPlayerId === p.id ? "Copied" : "Copy link"}
                        </button>

                        <button
                          onClick={() =>
                            setPlayers((ps) => ps.filter((x) => x.id !== p.id))
                          }
                          className="p-1 rounded-lg hover:bg-slate-100"
                          title="Remove player"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AddPlayer onAdd={(player) => setPlayers((ps) => [...ps, player])} />
        </div>

        {/* Right: Auto XI */}
        <div className="bg-white rounded-2xl shadow p-4 md:col-span-3">
          <h2 className="text-lg font-semibold mb-2">Suggested Playing XI</h2>
          <p className="text-sm text-slate-600 mb-3">
            Auto-picks from the current context:{" "}
            {activeMatch ? "Selected Match" : "Selected Week"}.
          </p>
          <ol className="space-y-2">
            {bestXI.map((p, i) => (
              <li
                key={p.id}
                className="flex items-center justify-between p-2 rounded-lg border"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 inline-flex items-center justify-center rounded-full bg-slate-100 text-xs">
                    {i + 1}
                  </span>
                  <span className="font-medium">{p.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100">
                    {p.role}
                  </span>
                </div>
                <div className="text-sm flex items-center gap-1">
                  <Star className="w-4 h-4" />
                  {p.rating.toFixed(1)}
                </div>
              </li>
            ))}
          </ol>

          {/* WhatsApp Share Button */}
          <button
            onClick={shareWhatsApp}
            className="mt-3 px-3 py-2 border rounded-lg flex items-center gap-2"
            title="Share Playing XI on WhatsApp"
          >
            <Share2 className="w-4 h-4" /> Share on WhatsApp
          </button>
        </div>
      </section>

      <footer className="mt-8 text-xs text-slate-500">
        <p>
          Local-only demo. Data is saved in your browser. You can Import/Backup
          JSON above.
        </p>
      </footer>
    </div>
  );
}

function AddPlayer({ onAdd }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("BAT");
  const [rating, setRating] = useState(7.0);

  const add = () => {
    const n = name.trim();
    if (!n) return;
    onAdd({
      id: crypto && crypto.randomUUID ? crypto.randomUUID() : `p_${Date.now()}`,
      name: n,
      role,
      rating: Number(rating) || 7,
    });
    setName("");
    setRole("BAT");
    setRating(7.0);
  };

  return (
    <div className="mt-4 p-3 border rounded-xl flex flex-col md:flex-row gap-2 md:items-end">
      <div className="grow">
        <label className="text-xs text-slate-500">Player Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Harsha"
          className="w-full border rounded-lg px-3 py-2"
        />
      </div>
      <div>
        <label className="text-xs text-slate-500">Role</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="border rounded-lg px-3 py-2"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-xs text-slate-500">Rating (0-10)</label>
        <input
          type="number"
          min={0}
          max={10}
          step={0.1}
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="w-24 border rounded-lg px-3 py-2"
        />
      </div>
      <button
        onClick={add}
        className="px-3 py-2 border rounded-lg flex items-center gap-2"
      >
        <UserPlus className="w-4 h-4" />
        Add
      </button>
    </div>
  );
}
