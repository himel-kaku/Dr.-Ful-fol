import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2, ClipboardList, Clock, Megaphone, Wheat } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { cropName } from "../../data/cropEvents";
import { demoNow, timeAgo } from "../../lib/dates";
import { Card, PriorityChip, StatusChip } from "../../components/ui";

export function StatCard({ icon, label, value, tone = "bg-soft text-brand" }: { icon: React.ReactNode; label: string; value: string | number; tone?: string }) {
  return (
    <Card className="flex items-center gap-4">
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <div>
        <p className="text-2xl font-extrabold text-ink">{value}</p>
        <p className="text-sm">{label}</p>
      </div>
    </Card>
  );
}

export default function ExpertDashboard() {
  const user = useCurrentUser()!;
  const db = useDB();
  const nowIso = demoNow(db.dayOffset);
  const mine = db.cases.filter((c) => c.assignedExpertId === user.id || c.answer?.expertId === user.id);
  const waiting = mine.filter((c) => c.status === "assigned" || c.status === "need_info");
  const high = waiting.filter((c) => c.priority === "high");
  const answered = mine.filter((c) => c.answer?.expertId === user.id);

  const byDisease = new Map<string, number>();
  db.cases.forEach((c) => {
    const d = c.answer?.disease ?? c.aiGuesses[0].disease;
    byDisease.set(d, (byDisease.get(d) ?? 0) + 1);
  });
  const bars = [...byDisease.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const max = Math.max(1, ...bars.map((b) => b[1]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Dashboard</h1>
        <p className="text-sm">Specialties: {user.specialties?.map(cropName).join(", ")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<ClipboardList />} label="Waiting for me" value={waiting.length} />
        <StatCard icon={<AlertTriangle />} label="High priority" value={high.length} tone="bg-red-100 text-red-700" />
        <StatCard icon={<CheckCircle2 />} label="Answered by me" value={answered.length} />
        <StatCard icon={<Clock />} label="Response deadline" value={`${db.settings.deadlineHours} h`} tone="bg-amber-100 text-amber-800" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">My waiting cases</h2>
            <Link to="/expert/cases" className="text-sm font-semibold text-brand">Open queue →</Link>
          </div>
          {waiting.length === 0 && <p className="text-sm">All caught up. 🎉</p>}
          <div className="divide-y divide-soft">
            {waiting.slice(0, 5).map((c) => (
              <Link key={c.id} to={`/expert/cases/${c.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 hover:bg-tint">
                <img src={c.photos[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-sm font-semibold text-ink">{cropName(c.cropId)} · AI: {c.aiGuesses[0].disease} ({Math.round(c.aiGuesses[0].confidence * 100)}%)</p>
                  <p className="text-xs">{db.users.find((u) => u.id === c.farmerId)?.name} · {timeAgo(c.createdAt, nowIso)}</p>
                </div>
                <PriorityChip p={c.priority} />
                <StatusChip status={c.status} />
              </Link>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Diseases reported (all cases)</h2>
          <div className="space-y-3">
            {bars.map(([d, n]) => (
              <div key={d}>
                <div className="mb-1 flex justify-between text-sm"><span>{d}</span><span className="font-semibold text-ink">{n}</span></div>
                <div className="h-2.5 rounded-full bg-soft"><div className="h-2.5 rounded-full bg-brand" style={{ width: `${(n / max) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/expert/seeds"><Card className="flex items-center gap-3 hover:border-mint"><Wheat className="text-brand" /><span className="font-semibold text-ink">Add a new seed variety</span></Card></Link>
        <Link to="/expert/post"><Card className="flex items-center gap-3 hover:border-mint"><Megaphone className="text-brand" /><span className="font-semibold text-ink">Post a farming update</span></Card></Link>
      </div>
    </div>
  );
}
