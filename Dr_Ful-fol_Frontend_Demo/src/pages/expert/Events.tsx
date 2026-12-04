import { Link, useNavigate } from "react-router-dom";
import { Copy, Pencil } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { cloneEvent } from "../../lib/api";
import { cropName } from "../../data/cropEvents";
import { fmtDate } from "../../lib/dates";
import { Button, Card, DemoNote, Pill } from "../../components/ui";
import { StageBar } from "./EventEditor";

export default function Events() {
  const db = useDB();
  const user = useCurrentUser()!;
  const nav = useNavigate();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Crop events</h1>
        <p className="text-sm">A crop event is the full path of a crop, written once. Every farmer session for that crop follows it.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {db.events.map((ev) => {
          const used = db.sessions.filter((s) => s.eventId === ev.id && s.status === "active").length;
          return (
            <Card key={ev.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-brand">{cropName(ev.cropId)} · {ev.season}</p>
                  <h2 className="mt-1 text-lg font-bold">{ev.title}</h2>
                  <p className="text-sm">{ev.variety} · {ev.region}</p>
                </div>
                <Pill tone="dark">v{ev.version}</Pill>
              </div>
              <StageBar ev={ev} />
              <div className="flex flex-wrap gap-2 text-xs">
                <Pill tone="grey">{ev.durationDays} days</Pill>
                <Pill tone="grey">{ev.tasks.length} activities</Pill>
                <Pill>{used} active farmer sessions</Pill>
              </div>
              <p className="text-xs">Updated {fmtDate(ev.updatedAt)} by {db.users.find((u) => u.id === ev.createdBy)?.name}{ev.changeNote && ` · “${ev.changeNote}”`}</p>
              <div className="flex gap-2">
                <Link to={`/expert/events/${ev.id}`}><Button variant="secondary"><Pencil size={16} /> View & edit</Button></Link>
                <Button variant="ghost" onClick={() => nav(`/expert/events/${cloneEvent(ev.id, user.id)}`)}><Copy size={16} /> Copy</Button>
              </div>
            </Card>
          );
        })}
      </div>
      <DemoNote>The three crop events are demo schedules, loosely based on common public guidance. They must be verified by qualified experts (e.g. BRRI, BARI, DAE) before real use.</DemoNote>
    </div>
  );
}
