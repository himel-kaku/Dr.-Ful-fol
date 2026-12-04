import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Camera, Check, ChevronDown, ChevronUp, SkipForward, Undo2 } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { endSession, setTaskStatus } from "../../lib/api";
import { cropName } from "../../data/cropEvents";
import { demoToday, fmtDate, fmtWeekday } from "../../lib/dates";
import { currentStage, dayNumber, progressPct, repeatLabel, upcomingDays } from "../../lib/schedule";
import { Button, Card, DemoNote, Pill, TaskIcon, TASK_STYLE, cx } from "../../components/ui";

export default function SessionDetail() {
  const { id } = useParams();
  const user = useCurrentUser()!;
  const db = useDB();
  const nav = useNavigate();
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const s = db.sessions.find((x) => x.id === id && x.farmerId === user.id);
  if (!s) return <p>Session not found. <Link className="text-brand" to="/farmer/sessions">Back</Link></p>;
  const ev = db.events.find((e) => e.id === s.eventId)!;
  const today = demoToday(db.dayOffset);
  const d = dayNumber(s, today);
  const stage = currentStage(ev, d);
  const days = upcomingDays(s, ev, today, 7);
  const total = days.reduce((n, x) => n + x.tasks.length, 0);

  return (
    <div className="space-y-4">
      <Link to="/farmer/sessions" className="inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft size={16} /> Sessions</Link>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[auto_1fr] lg:items-start">
      <div className="space-y-4">
      {/* header card */}
      <div className="rounded-2xl bg-deep p-4 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-mint">{cropName(ev.cropId)} · {ev.season}</p>
        <h1 className="mt-1 text-xl font-extrabold text-white">{s.plotName}</h1>
        <p className="text-sm text-pale">{ev.variety} · started {fmtDate(s.startDate, { day: "numeric", month: "short", year: "numeric" })}</p>
        <div className="mt-4 flex items-end justify-between">
          <div><p className="text-3xl font-extrabold text-white">Day {Math.max(0, d)}</p><p className="text-xs text-pale">of {ev.durationDays} days</p></div>
          <Pill tone="mint">{stage?.name ?? (d < 0 ? "Not started yet" : "Finished")}</Pill>
        </div>
        {/* stage timeline */}
        <div className="relative mt-4">
          <div className="flex h-3 overflow-hidden rounded-full">
            {ev.stages.map((st, i) => (
              <div key={st.name} title={st.name} style={{ width: `${((st.to - st.from + 1) / (ev.durationDays + 1)) * 100}%` }}
                className={["bg-mid", "bg-brand", "bg-mint", "bg-pale", "bg-amber-200"][i % 5]} />
            ))}
          </div>
          <div className="absolute -top-1 h-5 w-1 rounded bg-white shadow" style={{ left: `${progressPct(ev, d)}%` }} aria-label="Today" />
          <div className="mt-1.5 flex justify-between text-[10px] text-pale">{ev.stages.map((st) => <span key={st.name}>{st.name.split(" ")[0]}</span>)}</div>
        </div>
      </div>

      </div>
      {/* next 7 days */}
      <section className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-bold">Next 7 days</h2>
          <span className="text-xs font-semibold text-brand">{total} activities</span>
        </div>
        <div className="space-y-2.5">
          {days.map((day, i) => (
            <div key={day.date} className={cx("rounded-2xl bg-white p-3 shadow-card", i === 0 && "ring-2 ring-brand")}>
              <div className="mb-1 flex items-center justify-between">
                <p className="text-sm font-bold text-ink">
                  {i === 0 ? "Today" : i === 1 ? "Tomorrow" : fmtWeekday(day.date)} <span className="font-normal text-body">· {fmtDate(day.date)}</span>
                </p>
                <span className="text-[11px] font-semibold">Day {day.day}</span>
              </div>
              {day.tasks.length === 0 ? (
                <p className="text-xs">No activity. Just keep an eye on your crop.</p>
              ) : (
                <div className="divide-y divide-soft">
                  {day.tasks.map((t) => (
                    <div key={t.key} className="py-2">
                      <button className="flex w-full items-center gap-3 text-left" onClick={() => setOpen(open === t.key ? null : t.key)}>
                        <TaskIcon type={t.task.type} size={34} />
                        <div className="min-w-0 flex-1">
                          <p className={cx("text-sm font-semibold text-ink", t.status && "line-through opacity-60")}>{t.task.title}</p>
                          <p className="text-[11px]">{TASK_STYLE[t.task.type].label}{t.isTreatment && " · from expert’s treatment"}{t.status === "skipped" && " · skipped"}</p>
                        </div>
                        {t.status === "done" && <Check size={18} className="text-brand" />}
                        {open === t.key ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                      {open === t.key && (
                        <div className="ml-11 mt-2 space-y-2">
                          <p className="text-xs">{t.task.detail}</p>
                          {i === 0 || t.status ? (
                            <div className="flex gap-2">
                              {t.status ? (
                                <Button variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => setTaskStatus(s.id, t.key, undefined)}><Undo2 size={14} /> Undo</Button>
                              ) : (
                                <>
                                  <Button className="px-3 py-1.5 text-xs" onClick={() => setTaskStatus(s.id, t.key, "done")}><Check size={14} /> Done</Button>
                                  <Button variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => setTaskStatus(s.id, t.key, "skipped")}><SkipForward size={14} /> Skip</Button>
                                </>
                              )}
                            </div>
                          ) : (
                            <p className="text-[11px] italic">You’ll get a reminder on {fmtDate(t.date)}.</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="space-y-4 lg:col-start-1 lg:row-start-2">
      <Button variant="secondary" className="w-full" onClick={() => nav("/farmer/ask")}><Camera size={16} /> Problem with this crop? Ask the doctor</Button>

      {/* full guide */}
      <section>
        <button onClick={() => setShowAll(!showAll)} className="flex w-full items-center justify-between rounded-2xl bg-white p-3 text-sm font-bold text-ink shadow-card">
          Full crop guide ({ev.tasks.length} activities) {showAll ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {showAll && (
          <Card className="mt-2 space-y-2 p-3">
            {[...ev.tasks].sort((a, b) => a.day - b.day).map((t) => (
              <div key={t.id} className="flex items-center gap-2 text-xs">
                <TaskIcon type={t.type} size={24} />
                <span className="flex-1 font-semibold text-ink">{t.title}</span>
                <span>{repeatLabel(t)}</span>
              </div>
            ))}
            <p className="pt-1 text-[11px]">Guide v{ev.version} by {db.users.find((u) => u.id === ev.createdBy)?.name}</p>
          </Card>
        )}
      </section>

      <DemoNote>Demo schedule – illustrative only. Real timings must be set by verified food experts.</DemoNote>
      {s.status === "active" && (
        <button className="w-full text-center text-xs font-semibold text-red-700" onClick={() => { if (confirm("End this crop session?")) { endSession(s.id); nav("/farmer/sessions"); } }}>
          End session
        </button>
      )}
      </div>
      </div>
    </div>
  );
}
