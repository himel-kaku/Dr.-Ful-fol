import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { useDB } from "../../lib/store";
import { newTask, saveEvent } from "../../lib/api";
import { cropName } from "../../data/cropEvents";
import { occurrenceCount, repeatLabel } from "../../lib/schedule";
import { Button, Card, Field, TASK_STYLE, TaskIcon, cx, inputCls } from "../../components/ui";
import type { CropEvent, TaskType } from "../../types";

const STAGE_COLORS = ["bg-mid", "bg-brand", "bg-mint", "bg-pale", "bg-amber-200"];

export function StageBar({ ev }: { ev: CropEvent }) {
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full">
        {ev.stages.map((s, i) => (
          <div key={s.name + i} title={`${s.name}: day ${s.from}–${s.to}`} className={STAGE_COLORS[i % 5]} style={{ width: `${((s.to - s.from + 1) / (ev.durationDays + 1)) * 100}%` }} />
        ))}
      </div>
      <div className="mt-1 flex text-[11px]">
        {ev.stages.map((s, i) => <span key={s.name + i} className="truncate" style={{ width: `${((s.to - s.from + 1) / (ev.durationDays + 1)) * 100}%` }}>{s.name}</span>)}
      </div>
    </div>
  );
}

/** Timeline chart: one row per activity type, a dot for every day it happens. */
function TaskTimeline({ ev }: { ev: CropEvent }) {
  const types = Object.keys(TASK_STYLE) as TaskType[];
  const used = types.filter((t) => ev.tasks.some((x) => x.type === t));
  const ticks = Array.from({ length: Math.floor(ev.durationDays / 10) + 1 }, (_, i) => i * 10);
  return (
    <div className="space-y-2">
      {used.map((type) => (
        <div key={type} className="flex items-center gap-3">
          <span className="w-24 shrink-0 text-xs font-semibold text-ink">{TASK_STYLE[type].label}</span>
          <div className="relative h-6 flex-1 rounded-lg bg-tint">
            {ev.tasks.filter((t) => t.type === type).flatMap((t) =>
              Array.from({ length: occurrenceCount(t) }, (_, k) => t.day + k * (t.repeatEvery ?? 0)).map((d) => (
                <span key={t.id + d} title={`${t.title} · day ${d}`}
                  className={cx("absolute top-1 h-4 w-1.5 -translate-x-1/2 rounded-full", TASK_STYLE[type].dot)}
                  style={{ left: `${(d / ev.durationDays) * 100}%` }} />
              )),
            )}
          </div>
        </div>
      ))}
      <div className="flex items-center gap-3">
        <span className="w-24 shrink-0" />
        <div className="relative h-4 flex-1 text-[10px]">
          {ticks.map((t) => <span key={t} className="absolute -translate-x-1/2" style={{ left: `${(t / ev.durationDays) * 100}%` }}>{t}</span>)}
        </div>
      </div>
      <p className="text-center text-[11px]">Days after {ev.startLabel.toLowerCase()}</p>
    </div>
  );
}

export default function EventEditor() {
  const { id } = useParams();
  const db = useDB();
  const original = db.events.find((e) => e.id === id);
  const [ev, setEv] = useState<CropEvent | null>(original ? structuredClone(original) : null);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState("");
  const [draft, setDraft] = useState({ type: "water" as TaskType, title: "", detail: "", day: 0, repeat: false, every: 7, until: 30 });

  useEffect(() => {
    if (original && (!ev || ev.id !== original.id)) setEv(structuredClone(original));
  }, [original?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ev || !original) return <p>Crop event not found.</p>;
  const set = (patch: Partial<CropEvent>) => setEv({ ...ev, ...patch });
  const sessionsUsing = db.sessions.filter((s) => s.eventId === ev.id && s.status === "active").length;

  return (
    <div className="space-y-5">
      <Link to="/expert/events" className="inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft size={16} /> Crop events</Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand">{cropName(ev.cropId)} · version {original.version}</p>
          <h1 className="text-2xl font-extrabold">{ev.title}</h1>
          <p className="text-sm">Used by {sessionsUsing} active farmer session(s). Changes apply to their upcoming days.</p>
        </div>
      </div>
      {saved && <p className="rounded-xl bg-soft px-4 py-3 text-sm font-semibold text-brand-dark" role="status">{saved}</p>}

      <Card>
        <h2 className="mb-3 font-bold">Timeline</h2>
        <StageBar ev={ev} />
        <div className="mt-5"><TaskTimeline ev={ev} /></div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.3fr]">
        <Card className="space-y-3">
          <h2 className="font-bold">Details</h2>
          <Field label="Title"><input className={inputCls} value={ev.title} onChange={(e) => set({ title: e.target.value })} /></Field>
          <Field label="Variety"><input className={inputCls} value={ev.variety} onChange={(e) => set({ variety: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Season"><input className={inputCls} value={ev.season} onChange={(e) => set({ season: e.target.value })} /></Field>
            <Field label="Duration (days)"><input type="number" className={inputCls} value={ev.durationDays} onChange={(e) => set({ durationDays: Number(e.target.value) || 1 })} /></Field>
          </div>
          <Field label="Region"><input className={inputCls} value={ev.region} onChange={(e) => set({ region: e.target.value })} /></Field>
          <h3 className="pt-2 text-sm font-bold">Stages</h3>
          {ev.stages.map((s, i) => (
            <div key={i} className="grid grid-cols-[1fr_70px_70px_32px] items-center gap-2">
              <input className={inputCls} value={s.name} onChange={(e) => set({ stages: ev.stages.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} aria-label="Stage name" />
              <input type="number" className={inputCls} value={s.from} onChange={(e) => set({ stages: ev.stages.map((x, j) => (j === i ? { ...x, from: Number(e.target.value) } : x)) })} aria-label="From day" />
              <input type="number" className={inputCls} value={s.to} onChange={(e) => set({ stages: ev.stages.map((x, j) => (j === i ? { ...x, to: Number(e.target.value) } : x)) })} aria-label="To day" />
              <button className="text-red-700" onClick={() => set({ stages: ev.stages.filter((_, j) => j !== i) })} aria-label="Remove stage"><Trash2 size={16} /></button>
            </div>
          ))}
          <Button variant="ghost" onClick={() => { const last = ev.stages[ev.stages.length - 1]; set({ stages: [...ev.stages, { name: "New stage", from: (last?.to ?? -1) + 1, to: ev.durationDays }] }); }}><Plus size={16} /> Add stage</Button>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-bold">Activities ({ev.tasks.length})</h2>
          <div className="max-h-[380px] divide-y divide-soft overflow-y-auto">
            {[...ev.tasks].sort((a, b) => a.day - b.day).map((t) => (
              <div key={t.id} className="flex items-center gap-3 py-2">
                <TaskIcon type={t.type} size={30} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{t.title}</p>
                  <p className="truncate text-xs">{repeatLabel(t)} · {t.detail}</p>
                </div>
                <button className="text-red-700" onClick={() => set({ tasks: ev.tasks.filter((x) => x.id !== t.id) })} aria-label={`Remove ${t.title}`}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
          <div className="space-y-2 rounded-xl bg-tint p-3">
            <p className="text-sm font-bold text-ink">Add an activity</p>
            <div className="grid grid-cols-[130px_1fr] gap-2">
              <select className={inputCls} value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as TaskType })} aria-label="Type">
                {(Object.keys(TASK_STYLE) as TaskType[]).map((t) => <option key={t} value={t}>{TASK_STYLE[t].label}</option>)}
              </select>
              <input className={inputCls} placeholder="Title, e.g. Irrigate the field" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </div>
            <input className={inputCls} placeholder="Instructions for the farmer" value={draft.detail} onChange={(e) => setDraft({ ...draft, detail: e.target.value })} />
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span>Day</span><input type="number" className={cx(inputCls, "!w-20")} value={draft.day} onChange={(e) => setDraft({ ...draft, day: Number(e.target.value) })} />
              <label className="flex items-center gap-1"><input type="checkbox" className="accent-brand" checked={draft.repeat} onChange={(e) => setDraft({ ...draft, repeat: e.target.checked })} /> repeat every</label>
              <input type="number" disabled={!draft.repeat} className={cx(inputCls, "!w-16")} value={draft.every} onChange={(e) => setDraft({ ...draft, every: Number(e.target.value) })} />
              <span>days until day</span>
              <input type="number" disabled={!draft.repeat} className={cx(inputCls, "!w-20")} value={draft.until} onChange={(e) => setDraft({ ...draft, until: Number(e.target.value) })} />
            </div>
            <Button variant="secondary" disabled={!draft.title.trim()} onClick={() => {
              set({ tasks: [...ev.tasks, newTask({ type: draft.type, title: draft.title.trim(), detail: draft.detail.trim(), day: draft.day, ...(draft.repeat ? { repeatEvery: Math.max(1, draft.every), until: draft.until } : {}) })] });
              setDraft({ ...draft, title: "", detail: "" });
            }}><Plus size={16} /> Add activity</Button>
          </div>
        </Card>
      </div>

      <Card className="flex flex-wrap items-end gap-3">
        <div className="flex-1"><Field label="What changed? (shown to farmers)"><input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Added an extra irrigation in dry weeks" /></Field></div>
        <Button onClick={() => { saveEvent(ev, note || "Updated"); setSaved(`Saved as version ${original.version + 1}.`); setNote(""); }}><Save size={16} /> Save new version</Button>
      </Card>
    </div>
  );
}
