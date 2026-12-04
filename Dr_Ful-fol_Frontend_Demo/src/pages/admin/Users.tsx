import { useState } from "react";
import { useDB } from "../../lib/store";
import { setUserStatus } from "../../lib/api";
import { cropName } from "../../data/cropEvents";
import { Avatar, Card, Pill, cx, inputCls } from "../../components/ui";
import type { Role } from "../../types";

export default function Users() {
  const db = useDB();
  const [role, setRole] = useState<Role | "all">("all");
  const [q, setQ] = useState("");
  const list = db.users.filter((u) => (role === "all" || u.role === role) && u.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Users</h1>
      <div className="flex flex-wrap gap-3">
        <input className={cx(inputCls, "max-w-xs")} placeholder="Search by name…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={cx(inputCls, "!w-auto")} value={role} onChange={(e) => setRole(e.target.value as Role | "all")}>
          <option value="all">All roles</option><option value="farmer">Farmers</option><option value="expert">Food experts</option><option value="admin">Admins</option>
        </select>
      </div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-tint text-xs uppercase tracking-wider">
            <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">District</th><th className="px-4 py-3">Activity</th><th className="px-4 py-3">Status</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody className="divide-y divide-soft">
            {list.map((u) => {
              const activity = u.role === "farmer"
                ? `${db.sessions.filter((s) => s.farmerId === u.id).length} sessions · ${db.cases.filter((c) => c.farmerId === u.id).length} cases`
                : u.role === "expert" ? `${db.cases.filter((c) => c.answer?.expertId === u.id).length} answered · ${u.specialties?.map(cropName).join(", ")}` : "–";
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3"><span className="flex items-center gap-3"><Avatar name={u.name} size={32} /><span className="font-semibold text-ink">{u.name}<span className="block text-xs font-normal text-body">@{u.username}</span></span></span></td>
                  <td className="px-4 py-3 capitalize">{u.role === "expert" ? "Food expert" : u.role}</td>
                  <td className="px-4 py-3">{u.district}</td>
                  <td className="px-4 py-3 text-xs">{activity}</td>
                  <td className="px-4 py-3"><Pill tone={u.status === "active" ? "green" : u.status === "pending" ? "amber" : "red"}>{u.status}</Pill></td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== "admin" && u.status !== "pending" && (
                      <button className={cx("text-xs font-semibold", u.status === "active" ? "text-red-700" : "text-brand")}
                        onClick={() => setUserStatus(u.id, u.status === "active" ? "suspended" : "active")}>
                        {u.status === "active" ? "Suspend" : "Re‑activate"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
