import { Link } from "react-router-dom";
import { CalendarRange, ClipboardList, GraduationCap, ShieldCheck, Tractor } from "lucide-react";
import { useDB } from "../../lib/store";
import { cropName } from "../../data/cropEvents";
import { Card } from "../../components/ui";
import { StatCard } from "../expert/Dashboard";

export default function AdminDashboard() {
  const db = useDB();
  const farmers = db.users.filter((u) => u.role === "farmer");
  const experts = db.users.filter((u) => u.role === "expert" && u.status === "active");
  const pending = db.users.filter((u) => u.status === "pending");
  const open = db.cases.filter((c) => c.status === "assigned" || c.status === "need_info");
  const statusCounts = [
    ["With expert", db.cases.filter((c) => c.status === "assigned").length, "bg-amber-400"],
    ["More info needed", db.cases.filter((c) => c.status === "need_info").length, "bg-red-400"],
    ["Answered", db.cases.filter((c) => c.status === "answered").length, "bg-brand"],
  ] as const;
  const total = Math.max(1, db.cases.length);
  const load = experts.map((e) => ({ e, n: db.cases.filter((c) => c.assignedExpertId === e.id && (c.status === "assigned" || c.status === "need_info")).length }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Tractor />} label="Farmers" value={farmers.length} />
        <StatCard icon={<GraduationCap />} label="Active experts" value={experts.length} />
        <StatCard icon={<ClipboardList />} label="Open cases" value={open.length} tone="bg-amber-100 text-amber-800" />
        <StatCard icon={<CalendarRange />} label="Active crop sessions" value={db.sessions.filter((s) => s.status === "active").length} />
      </div>

      {pending.length > 0 && (
        <Link to="/admin/approvals">
          <Card className="flex items-center gap-3 border-mint bg-soft">
            <ShieldCheck className="text-brand" />
            <p className="font-semibold text-ink">{pending.length} expert application(s) waiting for approval →</p>
          </Card>
        </Link>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-bold">Cases by status</h2>
          <div className="flex h-4 overflow-hidden rounded-full">
            {statusCounts.map(([l, n, c]) => <div key={l} className={c} style={{ width: `${(n / total) * 100}%` }} title={`${l}: ${n}`} />)}
          </div>
          <div className="mt-3 space-y-1.5">
            {statusCounts.map(([l, n, c]) => <p key={l} className="flex items-center gap-2 text-sm"><span className={`h-3 w-3 rounded-full ${c}`} />{l}<b className="ml-auto text-ink">{n}</b></p>)}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Expert workload (open cases)</h2>
          <div className="space-y-3">
            {load.map(({ e, n }) => (
              <div key={e.id}>
                <div className="mb-1 flex justify-between text-sm"><span>{e.name} <span className="text-xs">({e.specialties?.map(cropName).join(", ")})</span></span><b className="text-ink">{n}</b></div>
                <div className="h-2.5 rounded-full bg-soft"><div className="h-2.5 rounded-full bg-brand" style={{ width: `${Math.min(100, n * 25)}%` }} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
