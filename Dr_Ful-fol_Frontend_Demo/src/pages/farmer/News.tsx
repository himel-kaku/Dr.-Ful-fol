import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, CloudRain, Leaf, Sprout } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { CROPS, cropName } from "../../data/cropEvents";
import { demoNow, timeAgo } from "../../lib/dates";
import { Card, Pill, cx } from "../../components/ui";
import type { CropId } from "../../types";

const CAT = {
  seed: { label: "New seed", icon: Sprout, tone: "green" as const },
  practice: { label: "Farming practice", icon: Leaf, tone: "mint" as const },
  advisory: { label: "Advisory", icon: CloudRain, tone: "amber" as const },
};

export default function News() {
  const user = useCurrentUser()!;
  const db = useDB();
  const [tab, setTab] = useState<"news" | "seeds">("news");
  const [crop, setCrop] = useState<CropId | "all" | "mine">("mine");
  const myCrops = new Set(db.sessions.filter((s) => s.farmerId === user.id).map((s) => db.events.find((e) => e.id === s.eventId)?.cropId));
  const nowIso = demoNow(db.dayOffset);

  const cropOk = (ids: CropId[]) => crop === "all" || (crop === "mine" ? ids.some((c) => myCrops.has(c)) : ids.includes(crop));
  const news = db.news.filter((n) => cropOk(n.cropIds) && (n.regions.length === 0 || n.regions.includes(user.district) || crop === "all")).sort((a, b) => b.at.localeCompare(a.at));
  const seeds = db.seeds.filter((s) => cropOk([s.cropId]));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold">News & seeds</h1>
      <div className="grid max-w-md grid-cols-2 rounded-xl bg-white p-1 shadow-card">
        {(["news", "seeds"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cx("rounded-lg py-2 text-sm font-semibold", tab === t ? "bg-brand text-white" : "text-body")}>
            {t === "news" ? "Updates" : "Seed catalogue"}
          </button>
        ))}
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {[{ id: "mine", name: "For my crops" }, { id: "all", name: "All" }, ...CROPS].map((c) => (
          <button key={c.id} onClick={() => setCrop(c.id as CropId | "all" | "mine")}
            className={cx("shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold", crop === c.id ? "border-brand bg-brand text-white" : "border-pale bg-white text-ink")}>
            {c.name}
          </button>
        ))}
      </div>

      {tab === "news" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {news.length === 0 && <p className="text-sm">No updates for this filter.</p>}
          {news.map((n) => {
            const C = CAT[n.category];
            const author = db.users.find((u) => u.id === n.authorId);
            return (
              <Card key={n.id}>
                <div className="flex items-center justify-between">
                  <Pill tone={C.tone}><C.icon size={12} /> {C.label}</Pill>
                  <span className="text-[11px]">{timeAgo(n.at, nowIso)}</span>
                </div>
                <p className="mt-2 font-bold text-ink">{n.title}</p>
                <p className="mt-1 text-sm">{n.body}</p>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span>By {author?.name} · {n.cropIds.map(cropName).join(", ")}</span>
                  {n.seedId && <Link to={`/farmer/seeds/${n.seedId}`} className="font-semibold text-brand">Seed details →</Link>}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {seeds.length === 0 && <p className="text-sm">No seeds for this filter.</p>}
          {seeds.map((s) => (
            <Link key={s.id} to={`/farmer/seeds/${s.id}`}>
              <Card className="flex h-full items-center gap-3 p-3 hover:border-mint">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-soft text-brand"><Sprout size={20} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink">{s.name}</p>
                  <div className="mt-1 flex flex-wrap gap-1">{s.tolerances.map((t) => <Pill key={t}>{t}</Pill>)}</div>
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
