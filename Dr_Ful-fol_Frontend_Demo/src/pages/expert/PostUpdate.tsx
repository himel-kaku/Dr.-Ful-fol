import { useState } from "react";
import { Megaphone } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { postNews } from "../../lib/api";
import { CROPS, cropName } from "../../data/cropEvents";
import { fmtDate } from "../../lib/dates";
import { Button, Card, Field, Pill, cx, inputCls } from "../../components/ui";
import type { CropId, NewsPost } from "../../types";

const DISTRICTS = ["Rangpur", "Bogura", "Jashore", "Dhaka", "Mymensingh", "Rajshahi", "Khulna", "Sylhet"];

export default function PostUpdate() {
  const user = useCurrentUser()!;
  const db = useDB();
  const [cat, setCat] = useState<NewsPost["category"]>("practice");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [crops, setCrops] = useState<CropId[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [ok, setOk] = useState("");
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const mine = db.news.filter((n) => n.authorId === user.id);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-extrabold">Post an update</h1>
          <p className="text-sm">Share new farming practices or advisories. Farmers with matching crops and regions get notified.</p>
        </div>
        {ok && <p className="rounded-xl bg-soft px-4 py-3 text-sm font-semibold text-brand-dark" role="status">{ok}</p>}
        <Card className="space-y-4">
          <Field label="Type" group>
            <div className="flex gap-2">
              {(["practice", "advisory", "seed"] as const).map((c) => (
                <button key={c} onClick={() => setCat(c)} className={cx("rounded-xl border px-3 py-2 text-sm font-semibold", cat === c ? "border-brand bg-soft text-ink" : "border-pale")}>
                  {c === "practice" ? "Farming practice" : c === "advisory" ? "Advisory" : "Seed news"}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Title"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Use yellow sticky traps against whiteflies" /></Field>
          <Field label="Message"><textarea className={cx(inputCls, "min-h-[120px]")} value={body} onChange={(e) => setBody(e.target.value)} /></Field>
          <Field label="Crops" hint="Leave empty for all crops" group>
            <div className="flex gap-2">{CROPS.map((c) => <button key={c.id} onClick={() => setCrops(toggle(crops, c.id))} className={cx("rounded-full border px-3 py-1 text-xs font-semibold", crops.includes(c.id) ? "border-brand bg-brand text-white" : "border-pale")}>{c.name}</button>)}</div>
          </Field>
          <Field label="Regions" hint="Leave empty for all regions" group>
            <div className="flex flex-wrap gap-2">{DISTRICTS.map((d) => <button key={d} onClick={() => setRegions(toggle(regions, d))} className={cx("rounded-full border px-3 py-1 text-xs font-semibold", regions.includes(d) ? "border-brand bg-brand text-white" : "border-pale")}>{d}</button>)}</div>
          </Field>
          <Button disabled={!title.trim() || !body.trim()} onClick={() => {
            postNews({ category: cat, title: title.trim(), body: body.trim(), cropIds: crops, regions, authorId: user.id });
            setOk("Posted. Matching farmers were notified."); setTitle(""); setBody(""); setCrops([]); setRegions([]);
          }}><Megaphone size={16} /> Publish update</Button>
        </Card>
      </div>
      <div className="space-y-3">
        <h2 className="pt-1 font-bold">My recent posts</h2>
        {mine.length === 0 && <p className="text-sm">Nothing posted yet.</p>}
        {mine.map((n) => (
          <Card key={n.id}>
            <Pill tone={n.category === "advisory" ? "amber" : "green"}>{n.category}</Pill>
            <p className="mt-2 font-semibold text-ink">{n.title}</p>
            <p className="text-xs">{fmtDate(n.at)} · {n.cropIds.length ? n.cropIds.map(cropName).join(", ") : "All crops"} · {n.regions.length ? n.regions.join(", ") : "All regions"}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
