import { useState } from "react";
import { Link } from "react-router-dom";
import { useCurrentUser, useDB } from "../../lib/store";
import { CROPS, cropName } from "../../data/cropEvents";
import { demoNow, timeAgo } from "../../lib/dates";
import { Card, PriorityChip, StatusChip, cx, inputCls } from "../../components/ui";

const PRI = { high: 0, medium: 1, low: 2 };

export default function CaseQueue() {
  const user = useCurrentUser()!;
  const db = useDB();
  const nowIso = demoNow(db.dayOffset);
  const [scope, setScope] = useState<"mine" | "all">("mine");
  const [status, setStatus] = useState<"open" | "answered" | "all">("open");
  const [crop, setCrop] = useState("all");

  const list = db.cases
    .filter((c) => scope === "all" || c.assignedExpertId === user.id)
    .filter((c) => status === "all" || (status === "open" ? c.status === "assigned" || c.status === "need_info" : c.status === "answered"))
    .filter((c) => crop === "all" || c.cropId === crop)
    .sort((a, b) => PRI[a.priority] - PRI[b.priority] || a.createdAt.localeCompare(b.createdAt));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Case queue</h1>
        <p className="text-sm">Sorted by priority, then by waiting time.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl bg-white p-1 shadow-card">
          {(["mine", "all"] as const).map((s) => (
            <button key={s} onClick={() => setScope(s)} className={cx("rounded-lg px-3 py-1.5 text-sm font-semibold", scope === s ? "bg-brand text-white" : "")}>
              {s === "mine" ? "Assigned to me" : "All experts"}
            </button>
          ))}
        </div>
        <select className={cx(inputCls, "!w-auto")} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="open">Open</option><option value="answered">Answered</option><option value="all">All statuses</option>
        </select>
        <select className={cx(inputCls, "!w-auto")} value={crop} onChange={(e) => setCrop(e.target.value)}>
          <option value="all">All crops</option>{CROPS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-tint text-xs uppercase tracking-wider text-body">
            <tr><th className="px-4 py-3">Case</th><th className="px-4 py-3">Farmer</th><th className="px-4 py-3">AI top guess</th><th className="px-4 py-3">Priority</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Waiting</th><th className="px-4 py-3">Expert</th></tr>
          </thead>
          <tbody className="divide-y divide-soft">
            {list.length === 0 && <tr><td className="px-4 py-6 text-center" colSpan={7}>No cases match these filters.</td></tr>}
            {list.map((c) => {
              const farmer = db.users.find((u) => u.id === c.farmerId);
              return (
                <tr key={c.id} className="hover:bg-tint">
                  <td className="px-4 py-3">
                    <Link to={`/expert/cases/${c.id}`} className="flex items-center gap-3 font-semibold text-ink">
                      <img src={c.photos[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      <span>{cropName(c.cropId)}<span className="block text-xs font-normal text-body">#{c.id}</span></span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">{farmer?.name}<span className="block text-xs">{farmer?.district}</span></td>
                  <td className="px-4 py-3">{c.aiGuesses[0].disease}<span className="block text-xs">{Math.round(c.aiGuesses[0].confidence * 100)}% confidence</span></td>
                  <td className="px-4 py-3"><PriorityChip p={c.priority} /></td>
                  <td className="px-4 py-3"><StatusChip status={c.status} /></td>
                  <td className="px-4 py-3">{timeAgo(c.createdAt, nowIso)}{c.transfers.length > 0 && <span className="block text-xs text-amber-700">{c.transfers.length} transfer(s)</span>}</td>
                  <td className="px-4 py-3 text-xs">{db.users.find((u) => u.id === c.assignedExpertId)?.name}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
