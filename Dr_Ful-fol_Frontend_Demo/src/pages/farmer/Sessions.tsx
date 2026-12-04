import { Link } from "react-router-dom";
import { ChevronRight, Plus, Sprout } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { cropName } from "../../data/cropEvents";
import { demoToday, fmtDate } from "../../lib/dates";
import { currentStage, dayNumber, progressPct, upcomingDays } from "../../lib/schedule";
import { Button, Card, Empty, Pill } from "../../components/ui";

export default function Sessions() {
  const user = useCurrentUser()!;
  const db = useDB();
  const today = demoToday(db.dayOffset);
  const sessions = db.sessions.filter((s) => s.farmerId === user.id);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Crop sessions</h1>
        <Link to="/farmer/sessions/new"><Button className="px-3 py-2"><Plus size={16} /> New</Button></Link>
      </div>
      {sessions.length === 0 && (
        <Empty icon={<Sprout />} title="No crop sessions yet" text="Start one when you begin cultivating a crop." action={<Link to="/farmer/sessions/new"><Button>Start a session</Button></Link>} />
      )}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {sessions.map((s) => {
        const ev = db.events.find((e) => e.id === s.eventId)!;
        const d = dayNumber(s, today);
        const stage = currentStage(ev, d);
        const week = upcomingDays(s, ev, today).reduce((n, x) => n + x.tasks.length, 0);
        const pct = progressPct(ev, d);
        return (
          <Link key={s.id} to={`/farmer/sessions/${s.id}`}>
            <Card className="h-full hover:border-mint">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-soft text-brand"><Sprout size={22} /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink">{cropName(ev.cropId)} · {s.plotName}</p>
                  <p className="text-xs">Started {fmtDate(s.startDate)} · Day {d} of {ev.durationDays}</p>
                </div>
                <ChevronRight size={18} />
              </div>
              <div className="mt-3 h-2 rounded-full bg-soft"><div className="h-2 rounded-full bg-brand" style={{ width: `${pct}%` }} /></div>
              <div className="mt-2 flex items-center justify-between">
                <Pill>{stage?.name ?? (d < 0 ? "Not started" : "Finished")}</Pill>
                <span className="text-xs font-semibold text-brand">{week} tasks in next 7 days</span>
              </div>
            </Card>
          </Link>
        );
      })}
      </div>
    </div>
  );
}
