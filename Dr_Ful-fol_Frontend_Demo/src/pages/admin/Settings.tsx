import { useState } from "react";
import { Save } from "lucide-react";
import { useDB } from "../../lib/store";
import { saveSettings } from "../../lib/api";
import { Button, Card, DemoNote, Field, inputCls } from "../../components/ui";

export default function AdminSettings() {
  const db = useDB();
  const [s, setS] = useState(db.settings);
  const [ok, setOk] = useState(false);
  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Platform settings</h1>
        <p className="text-sm">Rules for how cases move between experts.</p>
      </div>
      {ok && <p className="rounded-xl bg-soft px-4 py-3 text-sm font-semibold text-brand-dark" role="status">Settings saved.</p>}
      <Card className="space-y-4">
        <Field label="Expert response deadline (hours)" hint="If an expert doesn’t answer in time, the case moves to the next expert.">
          <input type="number" min={1} className={inputCls} value={s.deadlineHours} onChange={(e) => setS({ ...s, deadlineHours: Number(e.target.value) })} />
        </Field>
        <Field label="Maximum automatic reassignments" hint="After this, the admin is alerted and the case is escalated.">
          <input type="number" min={1} className={inputCls} value={s.maxReassign} onChange={(e) => setS({ ...s, maxReassign: Number(e.target.value) })} />
        </Field>
        <Field label="AI confidence threshold (%)" hint="Below this, a case is marked as uncertain and gets a higher priority.">
          <input type="number" min={0} max={100} className={inputCls} value={s.aiThreshold} onChange={(e) => setS({ ...s, aiThreshold: Number(e.target.value) })} />
        </Field>
        <Field label="Quiet hours (no non‑urgent notifications)">
          <input className={inputCls} value={s.quietHours} onChange={(e) => setS({ ...s, quietHours: e.target.value })} />
        </Field>
        <Button onClick={() => { saveSettings(s); setOk(true); setTimeout(() => setOk(false), 2500); }}><Save size={16} /> Save settings</Button>
      </Card>
      <DemoNote>These values are proposed starting points for discussion, not tested values.</DemoNote>
    </div>
  );
}
