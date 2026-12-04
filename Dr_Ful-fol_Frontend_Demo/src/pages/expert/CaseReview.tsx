import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRightLeft, BadgeCheck, MessageCircleQuestion, Send, ThumbsUp } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { answerCase, requestInfo, sendMessage, transferCase } from "../../lib/api";
import { cropName } from "../../data/cropEvents";
import { DISEASES, templatesFor } from "../../data/diseases";
import { demoNow, demoToday, fmtDate, timeAgo } from "../../lib/dates";
import { currentStage, dayNumber } from "../../lib/schedule";
import { Avatar, Button, Card, ConfidenceBar, DemoNote, Field, Modal, Pill, PriorityChip, StatusChip, TASK_STYLE, cx, inputCls } from "../../components/ui";

export default function CaseReview() {
  const { id } = useParams();
  const user = useCurrentUser()!;
  const db = useDB();
  const nav = useNavigate();
  const c = db.cases.find((x) => x.id === id);
  const [disease, setDisease] = useState("");
  const [summary, setSummary] = useState("");
  const [steps, setSteps] = useState("");
  const [useFollow, setUseFollow] = useState<boolean[]>([]);
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoText, setInfoText] = useState("Please send a closer photo of the underside of the leaf.");
  const [trOpen, setTrOpen] = useState(false);
  const [trTo, setTrTo] = useState("auto");
  const [trReason, setTrReason] = useState("Outside my speciality");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState("");

  const tpl = useMemo(() => (disease ? templatesFor(disease) : null), [disease]);
  useEffect(() => {
    if (c && !disease) setDisease(c.aiGuesses[0].disease);
  }, [c, disease]);
  useEffect(() => {
    if (tpl) {
      setSummary(tpl.summary);
      setSteps(tpl.steps.join("\n"));
      setUseFollow(tpl.followUp.map(() => true));
    }
  }, [tpl]);

  if (!c) return <p>Case not found.</p>;
  const farmer = db.users.find((u) => u.id === c.farmerId)!;
  const session = db.sessions.find((s) => s.id === c.sessionId);
  const ev = session && db.events.find((e) => e.id === session.eventId);
  const today = demoToday(db.dayOffset);
  const nowIso = demoNow(db.dayOffset);
  const isMine = c.assignedExpertId === user.id;
  const open = c.status === "assigned" || c.status === "need_info";
  const otherExperts = db.users.filter((u) => u.role === "expert" && u.status === "active" && u.id !== user.id);
  const agreed = disease === c.aiGuesses[0].disease;

  function send() {
    if (!tpl) return;
    answerCase(
      c!.id,
      user.id,
      { disease, agreedWithAi: agreed, summary, steps: steps.split("\n").map((s) => s.trim()).filter(Boolean) },
      tpl.followUp.filter((_, i) => useFollow[i]),
    );
    setDone("Answer sent. The farmer has been notified" + (session ? " and treatment tasks were added to the crop session." : "."));
  }

  return (
    <div className="space-y-5">
      <Link to="/expert/cases" className="inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft size={16} /> Case queue</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">{cropName(c.cropId)} case <span className="text-base font-semibold text-body">#{c.id}</span></h1>
          <p className="text-sm">Submitted {timeAgo(c.createdAt, nowIso)} · assigned to {db.users.find((u) => u.id === c.assignedExpertId)?.name}</p>
        </div>
        <div className="flex gap-2"><PriorityChip p={c.priority} /><StatusChip status={c.status} /></div>
      </div>
      {done && <p className="rounded-xl bg-soft px-4 py-3 text-sm font-semibold text-brand-dark" role="status">{done}</p>}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.1fr]">
        {/* left: what the farmer sent */}
        <div className="space-y-4">
          <Card>
            <div className="grid grid-cols-2 gap-2">
              {c.photos.map((p, i) => <img key={i} src={p} alt={`Crop photo ${i + 1}`} className={cx("w-full rounded-xl object-cover", c.photos.length === 1 ? "col-span-2 aspect-[4/3]" : "aspect-square")} />)}
            </div>
            {c.note && <p className="mt-3 rounded-xl bg-tint p-3 text-sm text-ink">“{c.note}”</p>}
            <div className="mt-3 flex flex-wrap gap-1.5">{c.symptoms.map((s) => <Pill key={s}>{s}</Pill>)}</div>
          </Card>
          <Card className="flex items-center gap-3">
            <Avatar name={farmer.name} />
            <div className="text-sm">
              <p className="font-semibold text-ink">{farmer.name}</p>
              <p>{farmer.district} · {farmer.phone}</p>
            </div>
          </Card>
          {session && ev && (
            <Card>
              <p className="text-xs font-bold uppercase tracking-widest text-brand">Linked crop session</p>
              <p className="mt-1 font-semibold text-ink">{session.plotName} · {ev.title}</p>
              <p className="text-sm">Day {dayNumber(session, today)} · stage: <b>{currentStage(ev, dayNumber(session, today))?.name}</b> · started {fmtDate(session.startDate)}</p>
            </Card>
          )}
          {c.transfers.length > 0 && (
            <Card>
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-amber-700">Transfer history</p>
              {c.transfers.map((t, i) => (
                <p key={i} className="text-sm">{db.users.find((u) => u.id === t.from)?.name} → <b>{db.users.find((u) => u.id === t.to)?.name}</b> · {t.reason}</p>
              ))}
            </Card>
          )}
          <Card>
            <p className="mb-2 font-bold text-ink">Messages</p>
            <div className="space-y-2">
              {c.messages.length === 0 && <p className="text-sm">No messages.</p>}
              {c.messages.map((m) => (
                <div key={m.id} className={cx("max-w-[85%] rounded-2xl px-3 py-2 text-sm", m.from === user.id ? "ml-auto bg-brand text-white" : "bg-tint text-ink")}>
                  <span className="block text-[11px] opacity-75">{db.users.find((u) => u.id === m.from)?.name}</span>{m.text}
                </div>
              ))}
            </div>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (msg.trim()) { sendMessage(c.id, user.id, msg.trim()); setMsg(""); } }}>
              <input className={inputCls} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Message the farmer…" />
              <button className="rounded-xl bg-brand px-3 text-white" aria-label="Send"><Send size={16} /></button>
            </form>
          </Card>
        </div>

        {/* right: AI + answer */}
        <div className="space-y-4">
          <Card>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand">AI suggestion</p>
            <div className="space-y-3">{c.aiGuesses.map((g, i) => <ConfidenceBar key={g.disease} label={g.disease} value={g.confidence} highlight={i === 0} />)}</div>
          </Card>

          {c.answer ? (
            <Card className="border-brand bg-soft">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand"><BadgeCheck size={16} /> Answered {timeAgo(c.answer.at, nowIso)}</p>
              <p className="mt-2 text-lg font-extrabold text-ink">{c.answer.disease} {c.answer.agreedWithAi ? <Pill>Agreed with AI</Pill> : <Pill tone="amber">Corrected AI</Pill>}</p>
              <p className="mt-1 text-sm">{c.answer.summary}</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-ink">{c.answer.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            </Card>
          ) : open && isMine ? (
            <Card className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-brand">Your diagnosis</p>
              <div className="flex flex-wrap gap-2">
                <Button variant={agreed ? "primary" : "secondary"} onClick={() => setDisease(c.aiGuesses[0].disease)}><ThumbsUp size={16} /> Agree with AI</Button>
                <select className={cx(inputCls, "!w-auto")} value={disease} onChange={(e) => setDisease(e.target.value)} aria-label="Correct disease">
                  {DISEASES[c.cropId].map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
                </select>
              </div>
              {!agreed && <p className="text-xs text-amber-700">You are correcting the AI. This case will be used to improve the model.</p>}
              <Field label="Summary for the farmer"><input className={inputCls} value={summary} onChange={(e) => setSummary(e.target.value)} /></Field>
              <Field label="Solution steps (one per line)" hint="Filled from the treatment template. Edit as needed.">
                <textarea className={cx(inputCls, "min-h-[130px]")} value={steps} onChange={(e) => setSteps(e.target.value)} />
              </Field>
              {tpl && (
                <div>
                  <p className="mb-1 text-sm font-semibold text-ink">Add follow‑up tasks to the farmer’s crop session</p>
                  {!session && <p className="text-xs">This case isn’t linked to a crop session, so no tasks will be added.</p>}
                  {session && tpl.followUp.map((f, i) => (
                    <label key={i} className="flex items-center gap-2 py-1 text-sm">
                      <input type="checkbox" checked={!!useFollow[i]} onChange={(e) => setUseFollow(useFollow.map((v, j) => (j === i ? e.target.checked : v)))} className="accent-brand" />
                      <span className={cx("rounded px-1.5 text-xs", TASK_STYLE[f.type].bg, TASK_STYLE[f.type].fg)}>{TASK_STYLE[f.type].label}</span>
                      {f.title} <span className="text-xs">({f.offset === 0 ? "today" : `in ${f.offset} days`})</span>
                    </label>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2 border-t border-soft pt-4">
                <Button onClick={send}><Send size={16} /> Send solution</Button>
                <Button variant="secondary" onClick={() => setInfoOpen(true)}><MessageCircleQuestion size={16} /> Ask for more info</Button>
                <Button variant="ghost" onClick={() => setTrOpen(true)}><ArrowRightLeft size={16} /> Transfer</Button>
              </div>
              <DemoNote>Treatment text is a demo template. Real products and doses must follow official guidelines.</DemoNote>
            </Card>
          ) : (
            <Card className="text-sm">This case is assigned to another expert. You can view it but not answer.</Card>
          )}
        </div>
      </div>

      <Modal open={infoOpen} onClose={() => setInfoOpen(false)} title="Ask the farmer for more information">
        <textarea className={cx(inputCls, "min-h-[100px]")} value={infoText} onChange={(e) => setInfoText(e.target.value)} />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setInfoOpen(false)}>Cancel</Button>
          <Button onClick={() => { requestInfo(c.id, user.id, infoText); setInfoOpen(false); setDone("Request sent. The deadline timer pauses until the farmer replies."); }}>Send request</Button>
        </div>
      </Modal>

      <Modal open={trOpen} onClose={() => setTrOpen(false)} title="Transfer this case">
        <div className="space-y-3">
          <Field label="Transfer to">
            <select className={inputCls} value={trTo} onChange={(e) => setTrTo(e.target.value)}>
              <option value="auto">Best available expert (automatic)</option>
              {otherExperts.map((e) => <option key={e.id} value={e.id}>{e.name} · {e.specialties?.map(cropName).join(", ")}</option>)}
            </select>
          </Field>
          <Field label="Reason">
            <select className={inputCls} value={trReason} onChange={(e) => setTrReason(e.target.value)}>
              <option>Outside my speciality</option><option>Too busy right now</option><option>Needs a specialist</option>
            </select>
          </Field>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setTrOpen(false)}>Cancel</Button>
          <Button onClick={() => { const to = transferCase(c.id, user.id, trTo, trReason); setTrOpen(false); if (to) nav("/expert/cases"); }}>Transfer</Button>
        </div>
      </Modal>
    </div>
  );
}
