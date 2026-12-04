import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarRange } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { createSession } from "../../lib/api";
import { CROPS } from "../../data/cropEvents";
import { demoToday, fmtDate, fmtWeekday } from "../../lib/dates";
import { upcomingDays } from "../../lib/schedule";
import { Button, Card, DemoNote, Field, TaskIcon, cx, inputCls } from "../../components/ui";
import type { CropId, CropSession } from "../../types";

export default function NewSession() {
  const user = useCurrentUser()!;
  const db = useDB();
  const nav = useNavigate();
  const today = demoToday(db.dayOffset);
  const [cropId, setCropId] = useState<CropId>("rice");
  const events = db.events.filter((e) => e.cropId === cropId);
  const [eventId, setEventId] = useState(events[0]?.id ?? "");
  const [plot, setPlot] = useState("My field");
  const [start, setStart] = useState(today);
  const ev = db.events.find((e) => e.id === eventId);

  const preview = ev
    ? upcomingDays({ id: "x", farmerId: user.id, eventId: ev.id, plotName: plot, startDate: start, createdAt: "", status: "active", progress: {}, extraTasks: [] } as CropSession, ev, start, 7).filter((d) => d.tasks.length)
    : [];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to="/farmer/sessions" className="inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft size={16} /> Sessions</Link>
      <div>
        <h1 className="text-xl font-extrabold">Start a crop session</h1>
        <p className="text-sm">Create it when you start cultivating. You’ll get daily reminders.</p>
      </div>

      <Field label="Crop" group>
        <div className="grid grid-cols-3 gap-2">
          {CROPS.map((c) => (
            <button key={c.id} onClick={() => { setCropId(c.id); setEventId(db.events.find((e) => e.cropId === c.id)?.id ?? ""); }}
              className={cx("rounded-xl border px-2 py-2 text-sm font-semibold", cropId === c.id ? "border-brand bg-soft text-ink" : "border-pale bg-white")}>
              {c.name} <span className="block text-xs font-normal">{c.bn}</span>
            </button>
          ))}
        </div>
      </Field>

      <Field label="Crop guide (made by food experts)">
        <select className={inputCls} value={eventId} onChange={(e) => setEventId(e.target.value)}>
          {events.map((e) => <option key={e.id} value={e.id}>{e.title} · {e.season}</option>)}
        </select>
      </Field>
      {ev && (
        <Card className="bg-tint p-3 text-xs">
          <p><b className="text-ink">Variety:</b> {ev.variety}</p>
          <p><b className="text-ink">Region:</b> {ev.region} · <b className="text-ink">Duration:</b> {ev.durationDays} days</p>
          <p><b className="text-ink">Day 0 =</b> {ev.startLabel.toLowerCase()}</p>
        </Card>
      )}

      <Field label="Plot name"><input className={inputCls} value={plot} onChange={(e) => setPlot(e.target.value)} /></Field>
      <Field label={ev ? `${ev.startLabel} (start date)` : "Start date"} hint="You can pick a past date if you already started.">
        <input type="date" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
      </Field>

      {ev && (
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-bold text-ink"><CalendarRange size={16} className="text-brand" /> Your first week</p>
          <div className="space-y-2">
            {preview.length === 0 && <p className="text-sm">No tasks in the first 7 days.</p>}
            {preview.map((d) => (
              <div key={d.date} className="flex items-center gap-3 rounded-xl bg-white p-2.5 shadow-card">
                <div className="w-12 text-center"><p className="text-[11px] font-semibold">{fmtWeekday(d.date)}</p><p className="text-sm font-bold text-ink">{fmtDate(d.date)}</p></div>
                <div className="flex flex-wrap gap-1.5">{d.tasks.map((t) => <span key={t.key} className="flex items-center gap-1 text-xs text-ink"><TaskIcon type={t.task.type} size={22} />{t.task.title}</span>)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Button className="w-full" disabled={!ev || !plot.trim()} onClick={() => nav(`/farmer/sessions/${createSession(user.id, eventId, plot.trim(), start)}`)}>
        Start session
      </Button>
      <DemoNote>Demo schedules are illustrative. Real schedules must come from verified food experts.</DemoNote>
    </div>
  );
}
