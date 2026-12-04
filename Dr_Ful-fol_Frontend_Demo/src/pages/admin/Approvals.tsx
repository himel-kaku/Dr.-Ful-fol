import { useState } from "react";
import { Check, ShieldCheck, X } from "lucide-react";
import { useDB } from "../../lib/store";
import { approveExpert, rejectExpert } from "../../lib/api";
import { cropName } from "../../data/cropEvents";
import { fmtDate } from "../../lib/dates";
import { Avatar, Button, Card, Empty, Pill } from "../../components/ui";

export default function Approvals() {
  const db = useDB();
  const [msg, setMsg] = useState("");
  const pending = db.users.filter((u) => u.role === "expert" && u.status === "pending");
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Expert approvals</h1>
        <p className="text-sm">Check each applicant’s qualifications before they can answer farmers.</p>
      </div>
      {msg && <p className="rounded-xl bg-soft px-4 py-3 text-sm font-semibold text-brand-dark" role="status">{msg}</p>}
      {pending.length === 0 && <Empty icon={<ShieldCheck />} title="No pending applications" text="Use “Reset demo data” to bring the sample applicants back." />}
      <div className="grid gap-4 md:grid-cols-2">
        {pending.map((u) => (
          <Card key={u.id} className="space-y-3">
            <div className="flex items-center gap-3">
              <Avatar name={u.name} size={44} />
              <div>
                <p className="font-bold text-ink">{u.name}</p>
                <p className="text-sm">{u.title} · {u.district}</p>
              </div>
            </div>
            <div className="space-y-1 text-sm">
              <p><b className="text-ink">Qualification:</b> {u.qualification}</p>
              <p><b className="text-ink">Specialties:</b> {u.specialties?.map(cropName).join(", ")}</p>
              <p><b className="text-ink">Phone:</b> {u.phone} · applied {fmtDate(u.joinedAt)}</p>
            </div>
            <Pill tone="amber">Documents: demo only</Pill>
            <div className="flex gap-2">
              <Button onClick={() => { approveExpert(u.id); setMsg(`${u.name} approved. They can now log in as “${u.username}”.`); }}><Check size={16} /> Approve</Button>
              <Button variant="danger" onClick={() => { rejectExpert(u.id); setMsg(`${u.name}’s application was rejected.`); }}><X size={16} /> Reject</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
