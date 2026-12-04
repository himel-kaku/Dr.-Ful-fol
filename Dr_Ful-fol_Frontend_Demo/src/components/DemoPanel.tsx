import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarPlus, LogOut, RotateCcw, Timer, Wrench, X } from "lucide-react";
import { useDB, useCurrentUser } from "../lib/store";
import { logout, nextDay, resetDemo, simulateDeadline } from "../lib/api";
import { demoToday, fmtDate } from "../lib/dates";
import { cx } from "./ui";

/** Floating panel with demo-only controls (not part of the real product). */
export default function DemoPanel() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const db = useDB();
  const user = useCurrentUser();
  const nav = useNavigate();
  const today = demoToday(db.dayOffset);

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 3500);
  };

  return (
    <div className="fixed bottom-24 right-4 z-40 md:bottom-4">
      {open ? (
        <div className="w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-mint bg-white p-4 shadow-xl animate-rise">
          <div className="mb-3 flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-bold text-ink">
              <Wrench size={16} className="text-brand" /> Demo tools
            </p>
            <button onClick={() => setOpen(false)} aria-label="Close demo tools" className="rounded p-1 hover:bg-soft">
              <X size={16} />
            </button>
          </div>
          <p className="mb-3 rounded-xl bg-tint px-3 py-2 text-xs text-body">
            Demo date: <b className="text-ink">{fmtDate(today, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</b>
            {db.dayOffset > 0 && <span> (+{db.dayOffset} d)</span>}
          </p>
          <div className="space-y-2">
            <button className="demo-btn flex w-full items-center gap-2 rounded-xl bg-soft px-3 py-2 text-left text-sm font-semibold text-ink hover:bg-mint/50"
              onClick={() => { nextDay(); flash("Moved to the next day. Farmers got today’s task notifications."); }}>
              <CalendarPlus size={16} /> Jump to next day
            </button>
            <button className="flex w-full items-center gap-2 rounded-xl bg-soft px-3 py-2 text-left text-sm font-semibold text-ink hover:bg-mint/50"
              onClick={() => flash(simulateDeadline())}>
              <Timer size={16} /> Simulate expert deadline passed
            </button>
            <button className="flex w-full items-center gap-2 rounded-xl bg-soft px-3 py-2 text-left text-sm font-semibold text-ink hover:bg-mint/50"
              onClick={() => { if (confirm("Reset all demo data to the start?")) { resetDemo(); flash("Demo data reset."); } }}>
              <RotateCcw size={16} /> Reset demo data
            </button>
            <button className="flex w-full items-center gap-2 rounded-xl bg-deep px-3 py-2 text-left text-sm font-semibold text-white hover:bg-ink"
              onClick={() => { logout(); nav("/login"); }}>
              <LogOut size={16} /> Switch account
            </button>
          </div>
          {msg && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800" role="status">{msg}</p>}
        </div>
      ) : (
        <button onClick={() => setOpen(true)} aria-label="Demo tools" title="Demo tools" className="flex items-center gap-2 rounded-full bg-deep p-3 text-sm font-semibold text-white shadow-lg hover:bg-ink md:px-4 md:py-2.5">
          <Wrench size={16} /> <span className="hidden md:inline">Demo tools</span>
        </button>
      )}
    </div>
  );
}
