import { Link } from "react-router-dom";
import { Camera, ChevronRight, ClipboardList } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { cropName } from "../../data/cropEvents";
import { demoNow, timeAgo } from "../../lib/dates";
import { Button, Card, Empty, StatusChip } from "../../components/ui";

export default function FarmerCases() {
  const user = useCurrentUser()!;
  const db = useDB();
  const cases = db.cases.filter((c) => c.farmerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const nowIso = demoNow(db.dayOffset);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">My cases</h1>
        <Link to="/farmer/ask"><Button className="px-3 py-2"><Camera size={16} /> New</Button></Link>
      </div>
      {cases.length === 0 ? (
        <Empty icon={<ClipboardList />} title="No questions yet" text="Send a photo of a sick crop to get help." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
        {cases.map((c) => (
          <Link key={c.id} to={`/farmer/cases/${c.id}`}>
            <Card className="flex h-full items-center gap-3 p-3 hover:border-mint">
              <img src={c.photos[0]} alt="Crop photo" className="h-16 w-16 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink">{cropName(c.cropId)}</p>
                <p className="truncate text-xs">{c.answer ? `Confirmed: ${c.answer.disease}` : `AI guess: ${c.aiGuesses[0].disease}`}</p>
                <div className="mt-1 flex items-center gap-2">
                  <StatusChip status={c.status} />
                  <span className="text-[11px]">{timeAgo(c.createdAt, nowIso)}</span>
                </div>
              </div>
              <ChevronRight size={18} />
            </Card>
          </Link>
        ))}
        </div>
      )}
    </div>
  );
}
