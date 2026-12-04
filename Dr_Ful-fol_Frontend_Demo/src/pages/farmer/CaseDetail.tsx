import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Send, Sprout } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { sendMessage } from "../../lib/api";
import { cropName } from "../../data/cropEvents";
import { SAFE_FIRST_STEPS } from "../../data/diseases";
import { fmtDate } from "../../lib/dates";
import { Avatar, Card, ConfidenceBar, StatusChip, cx, inputCls } from "../../components/ui";

export default function FarmerCaseDetail() {
  const { id } = useParams();
  const user = useCurrentUser()!;
  const db = useDB();
  const [text, setText] = useState("");
  const c = db.cases.find((x) => x.id === id && x.farmerId === user.id);
  if (!c) return <p>Case not found. <Link className="text-brand" to="/farmer/cases">Back</Link></p>;
  const expert = db.users.find((u) => u.id === (c.answer?.expertId ?? c.assignedExpertId));
  const session = db.sessions.find((s) => s.id === c.sessionId);

  const steps = [
    { label: "Sent", done: true },
    { label: "AI guess", done: true },
    { label: "With expert", done: true },
    { label: "Answered", done: c.status === "answered" || c.status === "closed" },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/farmer/cases" className="inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft size={16} /> My cases</Link>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-extrabold">{cropName(c.cropId)} case</h1>
          <p className="text-xs">#{c.id} · {fmtDate(c.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
        </div>
        <StatusChip status={c.status} />
      </div>

      {/* progress */}
      <div className="flex items-center">
        {steps.map((s, i) => (
          <div key={s.label} className="flex flex-1 flex-col items-center">
            <div className="flex w-full items-center">
              <div className={cx("h-1 flex-1", i === 0 ? "bg-transparent" : steps[i].done ? "bg-brand" : "bg-soft")} />
              <span className={cx("h-4 w-4 rounded-full border-2", s.done ? "border-brand bg-brand" : "border-pale bg-white")} />
              <div className={cx("h-1 flex-1", i === steps.length - 1 ? "bg-transparent" : steps[i + 1].done ? "bg-brand" : "bg-soft")} />
            </div>
            <span className="mt-1 text-[11px] font-semibold">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {c.photos.map((p, i) => <img key={i} src={p} alt={`Crop photo ${i + 1}`} className="h-32 w-40 shrink-0 rounded-2xl object-cover" />)}
      </div>
      {c.note && <p className="rounded-2xl bg-white p-3 text-sm shadow-card">“{c.note}”</p>}

      {c.answer ? (
        <Card className="border-brand bg-soft">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand"><BadgeCheck size={16} /> Confirmed by expert</p>
          <p className="mt-2 text-lg font-extrabold text-ink">{c.answer.disease}</p>
          <p className="mt-1 text-sm">{c.answer.summary}</p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-ink">{c.answer.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <div className="mt-3 flex items-center gap-2 border-t border-mint pt-3">
            <Avatar name={expert?.name ?? "Expert"} size={30} />
            <p className="text-xs"><b className="text-ink">{expert?.name}</b> · {expert?.title}</p>
          </div>
          {session && session.extraTasks.length > 0 && (
            <Link to={`/farmer/sessions/${session.id}`} className="mt-3 flex items-center gap-2 rounded-xl bg-white p-2.5 text-sm font-semibold text-brand">
              <Sprout size={16} /> Treatment tasks added to “{session.plotName}”
            </Link>
          )}
        </Card>
      ) : (
        <>
          <Card>
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-brand">AI guess · preliminary</p>
            <p className="mb-3 text-xs">Waiting for {expert?.name ?? "an expert"} to confirm.</p>
            <div className="space-y-3">{c.aiGuesses.map((g, i) => <ConfidenceBar key={g.disease} label={g.disease} value={g.confidence} highlight={i === 0} />)}</div>
          </Card>
          <Card>
            <p className="mb-2 font-bold text-ink">Safe first steps</p>
            <ul className="list-disc space-y-1 pl-5 text-sm">{SAFE_FIRST_STEPS.map((s) => <li key={s}>{s}</li>)}</ul>
          </Card>
        </>
      )}

      {/* messages */}
      <section>
        <h2 className="mb-2 font-bold">Messages</h2>
        <div className="space-y-2">
          {c.messages.length === 0 && <p className="text-sm">No messages yet.</p>}
          {c.messages.map((m) => {
            const mine = m.from === user.id;
            return (
              <div key={m.id} className={cx("max-w-[85%] rounded-2xl px-3 py-2 text-sm", mine ? "ml-auto bg-brand text-white" : "bg-white text-ink shadow-card")}>
                {m.text}
              </div>
            );
          })}
        </div>
        {c.status === "need_info" && <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">The expert needs more information. Please reply below.</p>}
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { sendMessage(c.id, user.id, text.trim()); setText(""); } }}>
          <input className={inputCls} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message…" />
          <button className="rounded-xl bg-brand px-3 text-white" aria-label="Send"><Send size={18} /></button>
        </form>
      </section>
    </div>
  );
}
