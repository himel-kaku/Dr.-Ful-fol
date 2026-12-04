import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BrainCircuit, Camera, ImagePlus, ShieldAlert, Trash2, UserCheck } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { submitCase } from "../../lib/api";
import { CROPS, cropName } from "../../data/cropEvents";
import { SAFE_FIRST_STEPS, SYMPTOMS } from "../../data/diseases";
import { Button, Card, ConfidenceBar, DemoNote, Field, cx, inputCls } from "../../components/ui";
import type { CropId, DiseaseCase } from "../../types";

/** Resize an uploaded image so it fits in browser storage. */
function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 640;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const SAMPLE: Record<CropId, string> = { rice: "/samples/rice-leaf.svg", potato: "/samples/potato-leaf.svg", tomato: "/samples/tomato-leaf.svg" };

export default function AskDoctor() {
  const user = useCurrentUser()!;
  const db = useDB();
  const nav = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const sessions = db.sessions.filter((s) => s.farmerId === user.id && s.status === "active");
  const [cropId, setCropId] = useState<CropId>("rice");
  const [sessionId, setSessionId] = useState<string>("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [phase, setPhase] = useState<"form" | "analysing" | "result">("form");
  const [result, setResult] = useState<DiseaseCase | null>(null);

  const sessionCrop = (id: string) => db.events.find((e) => e.id === db.sessions.find((s) => s.id === id)?.eventId)?.cropId;

  async function onFiles(files: FileList | null) {
    if (!files) return;
    const imgs = await Promise.all(Array.from(files).slice(0, 5 - photos.length).map(readImage));
    setPhotos((p) => [...p, ...imgs].slice(0, 5));
  }

  function submit() {
    setPhase("analysing");
    setTimeout(() => {
      const c = submitCase(user.id, { cropId, sessionId: sessionId || undefined, photos, symptoms, note });
      setResult(c);
      setPhase("result");
    }, 2200);
  }

  if (phase === "analysing") {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center py-10 text-center">
        <div className="relative h-48 w-48 overflow-hidden rounded-3xl bg-soft">
          <img src={photos[0]} alt="Your crop photo" className="h-full w-full object-cover" />
          <div className="animate-scan absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent to-mint/70" />
        </div>
        <BrainCircuit size={28} className="mt-6 animate-pulse text-brand" />
        <p className="mt-2 text-lg font-bold text-ink">AI is checking your photo…</p>
        <p className="text-sm">Comparing with common {cropName(cropId).toLowerCase()} diseases</p>
      </div>
    );
  }

  if (phase === "result" && result) {
    const expert = db.users.find((u) => u.id === result.assignedExpertId);
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
          <b>Preliminary result.</b> This is the AI’s guess. A food expert will confirm the disease and send the solution.
        </div>
        <Card>
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand">AI guess</p>
          <div className="space-y-3">
            {result.aiGuesses.map((g, i) => <ConfidenceBar key={g.disease} label={g.disease} value={g.confidence} highlight={i === 0} />)}
          </div>
        </Card>
        <Card>
          <p className="mb-2 flex items-center gap-2 font-bold text-ink"><ShieldAlert size={18} className="text-brand" /> Safe first steps</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">{SAFE_FIRST_STEPS.map((s) => <li key={s}>{s}</li>)}</ul>
        </Card>
        <Card className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-deep text-mint"><UserCheck size={20} /></span>
          <div className="text-sm">
            <p className="font-semibold text-ink">Sent to {expert?.name ?? "an expert"}</p>
            <p>You’ll get a notification when the expert answers.</p>
          </div>
        </Card>
        <Button className="w-full" onClick={() => nav(`/farmer/cases/${result.id}`)}>View my case</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-extrabold">Ask the crop doctor</h1>
        <p className="text-sm">Add a photo and tell us what you see.</p>
      </div>

      <Field label="Which crop?" group>
        <div className="grid grid-cols-3 gap-2">
          {CROPS.map((c) => (
            <button key={c.id} onClick={() => { setCropId(c.id); setSessionId(""); }}
              className={cx("rounded-xl border px-2 py-2 text-sm font-semibold", cropId === c.id ? "border-brand bg-soft text-ink" : "border-pale bg-white")}>
              {c.name} <span className="block text-xs font-normal">{c.bn}</span>
            </button>
          ))}
        </div>
      </Field>

      {sessions.some((s) => sessionCrop(s.id) === cropId) && (
        <Field label="Link to a crop session (optional)" hint="The expert will see your crop stage, and treatment tasks can be added to the session.">
          <select className={inputCls} value={sessionId} onChange={(e) => setSessionId(e.target.value)}>
            <option value="">Not linked</option>
            {sessions.filter((s) => sessionCrop(s.id) === cropId).map((s) => <option key={s.id} value={s.id}>{s.plotName}</option>)}
          </select>
        </Field>
      )}

      <Field label="Photos (up to 5)" group>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {photos.map((p, i) => (
            <div key={i} className="relative">
              <img src={p} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" />
              <button onClick={() => setPhotos(photos.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-700" aria-label="Remove photo"><Trash2 size={14} /></button>
            </div>
          ))}
          {photos.length < 5 && (
            <button onClick={() => fileRef.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-mint bg-white text-xs font-semibold text-brand">
              <Camera size={22} /> Add photo
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => onFiles(e.target.files)} />
        {photos.length === 0 && (
          <button onClick={() => setPhotos([SAMPLE[cropId]])} className="mt-2 flex items-center gap-1 text-xs font-semibold text-brand">
            <ImagePlus size={14} /> No photo handy? Use a sample {cropName(cropId).toLowerCase()} photo
          </button>
        )}
      </Field>

      <Field label="What do you see?" group>
        <div className="flex flex-wrap gap-2">
          {SYMPTOMS.map((s) => {
            const on = symptoms.includes(s);
            return (
              <button key={s} onClick={() => setSymptoms(on ? symptoms.filter((x) => x !== s) : [...symptoms, s])}
                className={cx("rounded-full border px-3 py-1.5 text-xs font-semibold", on ? "border-brand bg-brand text-white" : "border-pale bg-white text-ink")}>
                {s}
              </button>
            );
          })}
        </div>
      </Field>

      <Field label="Describe the problem">
        <textarea className={cx(inputCls, "min-h-[80px]")} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Brown spots on leaves since 3 days" />
      </Field>

      <Button className="w-full" disabled={photos.length === 0} onClick={submit}>Send to crop doctor</Button>
      <DemoNote>Demo: the AI result is simulated from your crop and symptoms. No real AI model runs here.</DemoNote>
    </div>
  );
}
