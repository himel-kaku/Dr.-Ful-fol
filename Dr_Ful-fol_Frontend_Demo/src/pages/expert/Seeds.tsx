import { useState } from "react";
import { Plus, Sprout } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { addSeed } from "../../lib/api";
import { CROPS, cropName } from "../../data/cropEvents";
import { fmtDate } from "../../lib/dates";
import { Button, Card, Field, Modal, Pill, inputCls } from "../../components/ui";
import type { CropId } from "../../types";

const TOL = ["Flood / submergence", "Drought", "Salinity", "Heat", "Cold", "Late blight resistance", "Short duration"];

export default function Seeds() {
  const user = useCurrentUser()!;
  const db = useDB();
  const [open, setOpen] = useState(false);
  const [ok, setOk] = useState("");
  const blank = { cropId: "rice" as CropId, name: "", tolerances: [] as string[], duration: "", yieldInfo: "", regions: "", seasons: "", source: "", description: "", announce: true };
  const [f, setF] = useState(blank);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Seed varieties</h1>
          <p className="text-sm">New seeds you add appear in the farmers’ seed catalogue and news.</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus size={16} /> Add new seed</Button>
      </div>
      {ok && <p className="rounded-xl bg-soft px-4 py-3 text-sm font-semibold text-brand-dark" role="status">{ok}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {db.seeds.map((s) => (
          <Card key={s.id} className="flex gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-soft text-brand"><Sprout /></span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-brand">{cropName(s.cropId)}</p>
              <p className="font-bold text-ink">{s.name}</p>
              <p className="mt-1 text-sm">{s.description}</p>
              <div className="mt-2 flex flex-wrap gap-1">{s.tolerances.map((t) => <Pill key={t}>{t}</Pill>)}</div>
              <p className="mt-2 text-xs">{s.duration} · {s.regions.join(", ")} · added {fmtDate(s.addedAt)}</p>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add a new seed variety">
        <div className="max-h-[65vh] space-y-3 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Crop">
              <select className={inputCls} value={f.cropId} onChange={(e) => setF({ ...f, cropId: e.target.value as CropId })}>
                {CROPS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Growth duration"><input className={inputCls} value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} placeholder="e.g. ≈ 120 days" /></Field>
          </div>
          <Field label="Variety name"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Drought‑tolerant rice" /></Field>
          <Field label="Tolerances" group>
            <div className="flex flex-wrap gap-2">
              {TOL.map((t) => {
                const on = f.tolerances.includes(t);
                return <button key={t} type="button" onClick={() => setF({ ...f, tolerances: on ? f.tolerances.filter((x) => x !== t) : [...f.tolerances, t] })}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${on ? "border-brand bg-brand text-white" : "border-pale"}`}>{t}</button>;
              })}
            </div>
          </Field>
          <Field label="Short description for farmers"><textarea className={inputCls} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Suitable regions" hint="Comma separated"><input className={inputCls} value={f.regions} onChange={(e) => setF({ ...f, regions: e.target.value })} /></Field>
            <Field label="Seasons" hint="Comma separated"><input className={inputCls} value={f.seasons} onChange={(e) => setF({ ...f, seasons: e.target.value })} /></Field>
          </div>
          <Field label="Expected yield"><input className={inputCls} value={f.yieldInfo} onChange={(e) => setF({ ...f, yieldInfo: e.target.value })} /></Field>
          <Field label="Source"><input className={inputCls} value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} placeholder="e.g. BRRI release note" /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-brand" checked={f.announce} onChange={(e) => setF({ ...f, announce: e.target.checked })} /> Also post it as news and notify farmers who grow this crop</label>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!f.name.trim()} onClick={() => {
            const split = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
            addSeed({ cropId: f.cropId, name: f.name.trim(), tolerances: f.tolerances, duration: f.duration || "–", yieldInfo: f.yieldInfo || "–", regions: split(f.regions).length ? split(f.regions) : ["All regions"], seasons: split(f.seasons), source: f.source || "–", description: f.description, addedBy: user.id }, f.announce);
            setOpen(false); setOk(`“${f.name}” added${f.announce ? " and announced to farmers" : ""}.`); setF(blank);
          }}>Save seed</Button>
        </div>
      </Modal>
    </div>
  );
}
