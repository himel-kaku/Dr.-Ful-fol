import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Camera, MapPin, Sprout } from "lucide-react";
import { useDB } from "../../lib/store";
import { cropName } from "../../data/cropEvents";
import { Card, DemoNote, Pill } from "../../components/ui";

export default function SeedDetail() {
  const { id } = useParams();
  const db = useDB();
  const s = db.seeds.find((x) => x.id === id);
  if (!s) return <p>Seed not found.</p>;
  const by = db.users.find((u) => u.id === s.addedBy);
  const rows: [string, string][] = [
    ["Crop", cropName(s.cropId)],
    ["Duration", s.duration],
    ["Yield", s.yieldInfo],
    ["Seasons", s.seasons.join(", ")],
    ["Source", s.source],
  ];
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to="/farmer/news" className="inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft size={16} /> News & seeds</Link>
      <div className="rounded-2xl bg-deep p-5 text-white">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mint text-deep"><Sprout size={24} /></span>
        <h1 className="mt-3 text-xl font-extrabold text-white">{s.name}</h1>
        <div className="mt-2 flex flex-wrap gap-1">{s.tolerances.map((t) => <Pill key={t} tone="mint">{t}</Pill>)}</div>
      </div>
      <p className="text-sm text-ink">{s.description}</p>
      <Card className="divide-y divide-soft p-0">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-sm"><span>{k}</span><span className="text-right font-semibold text-ink">{v}</span></div>
        ))}
      </Card>
      <Card>
        <p className="mb-2 flex items-center gap-2 text-sm font-bold text-ink"><MapPin size={16} className="text-brand" /> Suitable regions</p>
        <div className="flex flex-wrap gap-1">{s.regions.map((r) => <Pill key={r} tone="grey">{r}</Pill>)}</div>
      </Card>
      <p className="text-xs">Added by {by?.name} ({by?.title})</p>
      <Link to="/farmer/ask" className="flex items-center justify-center gap-2 rounded-xl bg-soft py-2.5 text-sm font-semibold text-ink"><Camera size={16} /> Ask an expert if it suits my field</Link>
      <DemoNote>Seed details are demo data. Replace with official BRRI/BARI information before real use.</DemoNote>
    </div>
  );
}
