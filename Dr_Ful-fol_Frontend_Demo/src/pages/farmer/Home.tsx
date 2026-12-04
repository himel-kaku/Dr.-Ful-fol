import { Link, useNavigate } from "react-router-dom";
import { Camera, CheckCircle2, ChevronRight, CloudSun, Plus, Sprout } from "lucide-react";
import { useCurrentUser, useDB } from "../../lib/store";
import { demoToday, fmtDate } from "../../lib/dates";
import { tasksOnDate } from "../../lib/schedule";
import { setTaskStatus } from "../../lib/api";
import { cropName } from "../../data/cropEvents";
import { Card, Pill, StatusChip, TaskIcon, cx } from "../../components/ui";

export default function FarmerHome() {
  const user = useCurrentUser()!;
  const db = useDB();
  const nav = useNavigate();
  const today = demoToday(db.dayOffset);
  const sessions = db.sessions.filter((s) => s.farmerId === user.id && s.status === "active");
  const todays = sessions.flatMap((s) => {
    const ev = db.events.find((e) => e.id === s.eventId)!;
    return tasksOnDate(s, ev, today).map((t) => ({ ...t, session: s, ev }));
  });
  const latestCase = db.cases.filter((c) => c.farmerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const news = db.news[0];
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-5">
      {/* banner */}
      <div className="relative -mx-4 -mt-4 h-48 overflow-hidden md:mx-0 md:mt-0 md:h-72 md:rounded-3xl">
        <img src="/banner-bd-field.svg" alt="A Bangladeshi farmer in a green paddy field" className="h-full w-full object-cover object-[70%_50%] md:object-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep/85 via-deep/20 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between md:bottom-6 md:left-8 md:right-8">
          <div>
            <p className="text-sm text-pale">{greet},</p>
            <p className="text-2xl font-extrabold text-white md:text-4xl">{user.name.split(" ")[0]}</p>
            <p className="hidden text-sm text-pale md:block">Here is what your crops need today.</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink">
            <CloudSun size={14} className="text-amber-600" /> 24°C · {user.district}
          </div>
        </div>
      </div>

      {/* quick actions */}
      <div className="grid grid-cols-2 gap-3 md:gap-5">
        <button onClick={() => nav("/farmer/ask")} className="flex flex-col items-start gap-2 rounded-2xl bg-brand p-4 text-left text-white shadow-card md:p-6 md:text-lg">
          <Camera size={22} />
          <span className="font-bold leading-tight">Ask the crop doctor</span>
          <span className="text-xs text-soft">Photo + symptoms</span>
        </button>
        <button onClick={() => nav("/farmer/sessions/new")} className="flex flex-col items-start gap-2 rounded-2xl bg-deep p-4 text-left text-white shadow-card md:p-6 md:text-lg">
          <Plus size={22} />
          <span className="font-bold leading-tight">Start a crop session</span>
          <span className="text-xs text-pale">Daily guidance</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-5">
      {/* today's tasks */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-bold">Today’s tasks</h2>
          <span className="text-xs text-body">{fmtDate(today, { weekday: "long", day: "numeric", month: "short" })}</span>
        </div>
        {todays.length === 0 ? (
          <Card className="text-sm">
            {sessions.length ? "No tasks today. Check your sessions for the next 7 days." : "Start a crop session to get daily tasks."}
          </Card>
        ) : (
          <div className="space-y-2">
            {todays.map((t) => (
              <Card key={t.key} className="flex items-center gap-3 p-3">
                <TaskIcon type={t.task.type} />
                <Link to={`/farmer/sessions/${t.session.id}`} className="min-w-0 flex-1">
                  <p className={cx("text-sm font-semibold text-ink", t.status === "done" && "line-through opacity-60")}>{t.task.title}</p>
                  <p className="truncate text-xs">{t.session.plotName} · {cropName(t.ev.cropId)}{t.isTreatment && " · treatment"}</p>
                </Link>
                <button
                  onClick={() => setTaskStatus(t.session.id, t.key, t.status === "done" ? undefined : "done")}
                  className={cx("rounded-full p-1", t.status === "done" ? "text-brand" : "text-pale hover:text-brand")}
                  aria-label={t.status === "done" ? "Mark as not done" : "Mark as done"}
                >
                  <CheckCircle2 size={26} />
                </button>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* sessions */}
      {sessions.length > 0 && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-bold">My crop sessions</h2>
            <Link to="/farmer/sessions" className="text-xs font-semibold text-brand">See all</Link>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 xl:grid-cols-3">
            {sessions.map((s) => {
              const ev = db.events.find((e) => e.id === s.eventId)!;
              return (
                <Link key={s.id} to={`/farmer/sessions/${s.id}`} className="w-44 shrink-0 rounded-2xl bg-white p-3 shadow-card hover:ring-2 hover:ring-mint md:w-auto">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-soft text-brand"><Sprout size={18} /></span>
                  <p className="mt-2 text-sm font-bold text-ink">{cropName(ev.cropId)}</p>
                  <p className="truncate text-xs">{s.plotName}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      </div>
      <div className="space-y-5">
      {/* latest case */}
      {latestCase && (
        <section>
          <h2 className="mb-2 font-bold">Latest question</h2>
          <Card onClick={() => nav(`/farmer/cases/${latestCase.id}`)} className="flex items-center gap-3 p-3">
            <img src={latestCase.photos[0]} alt="Your crop photo" className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{cropName(latestCase.cropId)} · {latestCase.answer?.disease ?? latestCase.aiGuesses[0].disease + "?"}</p>
              <div className="mt-1"><StatusChip status={latestCase.status} /></div>
            </div>
            <ChevronRight size={18} />
          </Card>
        </section>
      )}

      {/* news teaser */}
      {news && (
        <section>
          <h2 className="mb-2 font-bold">Latest news</h2>
          <Card onClick={() => nav("/farmer/news")} className="p-3">
            <Pill tone={news.category === "advisory" ? "amber" : "green"}>{news.category === "seed" ? "New seed" : news.category === "advisory" ? "Advisory" : "Farming practice"}</Pill>
            <p className="mt-2 text-sm font-semibold text-ink">{news.title}</p>
          </Card>
        </section>
      )}
      </div>
      </div>
    </div>
  );
}
