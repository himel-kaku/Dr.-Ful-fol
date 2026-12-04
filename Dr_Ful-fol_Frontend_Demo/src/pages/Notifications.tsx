import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { useCurrentUser, useDB } from "../lib/store";
import { markAllRead } from "../lib/api";
import { demoNow, timeAgo } from "../lib/dates";
import { Empty, cx } from "../components/ui";

export default function Notifications() {
  const user = useCurrentUser()!;
  const db = useDB();
  const nav = useNavigate();
  const list = db.notifications.filter((n) => n.userId === user.id);
  const nowIso = demoNow(db.dayOffset);
  // mark as read a moment after opening, so the user still sees which ones were new
  useEffect(() => {
    const t = setTimeout(() => markAllRead(user.id), 1500);
    return () => clearTimeout(t);
  }, [user.id]);

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <h1 className="text-xl font-extrabold">Notifications</h1>
      {list.length === 0 && <Empty icon={<Bell />} title="No notifications" />}
      {list.map((n) => (
        <button key={n.id} onClick={() => n.link && nav(n.link)}
          className={cx("flex w-full items-start gap-3 rounded-2xl p-3 text-left shadow-card", n.read ? "bg-white" : "bg-soft ring-1 ring-mint")}>
          <span className={cx("mt-1 h-2.5 w-2.5 shrink-0 rounded-full", n.read ? "bg-pale" : "bg-brand")} />
          <span className="flex-1">
            <span className="block text-sm font-semibold text-ink">{n.text}</span>
            <span className="text-xs">{timeAgo(n.at, nowIso)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
