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
} from "lucide-react";

// ---- Utilities ----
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
  // Weekend key uses Saturday of that week
  const day = d.getDay();
  const diffToSat = 6 - day;
  const sat = new Date(d);
  sat.setDate(d.getDate() + diffToSat);
  sat.setHours(0, 0, 0, 0);
  return sat.toISOString().slice(0, 10);
};

const ROLES = ["BAT", "BOWL", "AR", "WK"];

// ---- Demo Data ----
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

// ---- App ----
export default function CricketAvailabilityApp() {
  const CLUB_NAME = "Taciti Cricket Club";

  const [players, setPlayers] = useState(() => load("players", DEMO_PLAYERS));
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    // next Saturday
    const diff = (6 - now.getDay() + 7) % 7;
    const sat = new Date(now);
    sat.setDate(now.getDate() + diff);
    return sat.toISOString().slice(0, 10);
  });
  const wk = weekKey(selectedDate);
  const [availability, setAvailability] = useState(() =>
    load("availability", {})
  );
  const [search, setSearch] = useState("");
  const [minRating, setMinRating] = useState(0);

  useEffect(() => {
    save("players", players);
  }, [players]);
  useEffect(() => {
    save("availability", availability);
  }, [availability]);

  const setAvail = (playerId, status) => {
    setAvailability((prev) => ({
      ...prev,
      [wk]: { ...(prev[wk] || {}), [playerId]: status },
    }));
  };

  const statuses = { Y: "Yes", M: "Maybe", N: "No" };

  const filtered = useMemo(
    () =>
      players
        .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
        .filter((p) => p.rating >= minRating),
    [players, search, minRating]
  );

  const weekAvail = availability[wk] || {};

  const exportCSV = () => {
    const rows = [
      ["Name", "Role", "Rating", "Availability"],
      ...players.map((p) => [
        p.name,
        p.role,
        p.rating,
        statuses[weekAvail[p.id] || ""] || "",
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
    a.download = `availability_${wk}.csv`;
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
      } catch {
        alert("Invalid JSON");
      }
    };
    reader.readAsText(f);
  };

  const saveJSON = () => {
    const data = { players, availability };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cricket_availability_backup_${wk}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Auto-select Playing XI: ensure 1 WK, ≥4 bowlers (BOWL/AR), ≥5 batters (BAT/AR); prioritize Yes over Maybe; sort by rating
  const bestXI = useMemo(() => {
    const availYes = players
      .filter((p) => weekAvail[p.id] === "Y" || weekAvail[p.id] === "M")
      .sort(
        (a, b) =>
          (weekAvail[b.id] === "Y") - (weekAvail[a.id] === "Y") ||
          b.rating - a.rating
      );

    const team = [];
    const pushIfNotFull = (p) => {
      if (team.length < 11 && !team.some((x) => x.id === p.id)) team.push(p);
    };

    const isWK = (p) => p.role === "WK";
    const isBowl = (p) => p.role === "BOWL" || p.role === "AR";
    const isBat = (p) => p.role === "BAT" || p.role === "AR";

    // 1) WK
    const wk1 = availYes.find(isWK);
    if (wk1) pushIfNotFull(wk1);
    // 2) 4 bowlers
    availYes.filter(isBowl).slice(0, 4).forEach(pushIfNotFull);
    // 3) 5 batters
    availYes.filter(isBat).slice(0, 5).forEach(pushIfNotFull);
    // 4) fill remaining by rating
    availYes.forEach(pushIfNotFull);

    return team.slice(0, 11);
  }, [players, weekAvail]);

  const counts = useMemo(() => {
    const all = players.length;
    const y = Object.values(weekAvail).filter((s) => s === "Y").length;
    const m = Object.values(weekAvail).filter((s) => s === "M").length;
    const n = Object.values(weekAvail).filter((s) => s === "N").length;
    return { all, y, m, n };
  }, [players, weekAvail]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <header className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <CalendarDays className="w-8 h-8" />
          <h1 className="text-2xl md:text-3xl font-bold">
            {CLUB_NAME} — Weekend Availability
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
        </div>
      </header>

      <section className="grid md:grid-cols-3 gap-6 mt-6">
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
                            weekAvail[p.id] === "Y"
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
                            weekAvail[p.id] === "M"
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
                            weekAvail[p.id] === "N"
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
                      <button
                        onClick={() =>
                          setPlayers((ps) => ps.filter((x) => x.id !== p.id))
                        }
                        className="p-1 rounded-lg hover:bg-slate-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AddPlayer onAdd={(player) => setPlayers((ps) => [...ps, player])} />
        </div>

        {/* Right: Auto XI */}
        <div className="bg-white rounded-2xl shadow p-4">
          <h2 className="text-lg font-semibold mb-2">Suggested Playing XI</h2>
          <p className="text-sm text-slate-600 mb-3">
            Auto-picks based on availability & ratings, while balancing roles (1
            WK, ≥4 bowlers, ≥5 batters).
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
          <div className="mt-4 text-sm text-slate-600">
            <p>
              Tip: Mark players as <b>Yes/Maybe/No</b> on the left. This XI
              updates automatically.
            </p>
          </div>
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
    const id =
      crypto && crypto.randomUUID ? crypto.randomUUID() : `p_${Date.now()}`;
    onAdd({ id, name: n, role, rating: Number(rating) || 7 });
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
