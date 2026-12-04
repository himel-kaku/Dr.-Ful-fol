import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Lock, ShieldCheck, Sprout, Tractor, User as UserIcon } from "lucide-react";
import { useDB } from "../lib/store";
import { login } from "../lib/api";
import { Button, cx, inputCls } from "../components/ui";
import type { Role } from "../types";

const ROLE_META: Record<Role, { label: string; icon: typeof Tractor; color: string }> = {
  farmer: { label: "Farmer", icon: Tractor, color: "bg-brand" },
  expert: { label: "Food expert", icon: GraduationCap, color: "bg-deep" },
  admin: { label: "Admin", icon: ShieldCheck, color: "bg-body" },
};

export default function Login() {
  const db = useDB();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const doLogin = (u: string, p: string) => {
    const r = login(u, p);
    if (r.ok) nav(`/${r.role}`);
    else setError(r.error);
  };

  const accounts = db.users.filter((u) => u.status !== "suspended");

  return (
    <div className="min-h-full bg-tint">
      {/* hero banner */}
      <div className="relative h-64 overflow-hidden md:h-80">
        <img src="/banner-bd-field.svg" alt="A Bangladeshi farmer standing in a green paddy field" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-deep/85 via-deep/40 to-transparent" />
        <div className="absolute inset-0 mx-auto flex max-w-6xl flex-col justify-center px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mint text-deep">
              <Sprout size={26} />
            </span>
            <h1 className="text-4xl font-extrabold text-white md:text-5xl">Dr. Ful‑fol</h1>
          </div>
          <p className="mt-3 max-w-md text-lg text-pale">AI + expert crop doctor for Bangladeshi farmers, from seed to harvest.</p>
          <p className="mt-2 text-sm font-semibold text-mint">Team Believers · BUET · Frontend demo</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 md:grid-cols-[1fr_1.2fr]">
        {/* login form */}
        <div className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="text-xl font-bold">Log in</h2>
          <p className="mt-1 text-sm text-body">Use one of the demo accounts. All passwords are <b>demo123</b>.</p>
          <form
            className="mt-5 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              doLogin(username, password);
            }}
          >
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-ink">Username</span>
              <div className="relative">
                <UserIcon size={16} className="absolute left-3 top-3 text-body" />
                <input className={cx(inputCls, "pl-9")} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. rahim" autoComplete="username" />
              </div>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-ink">Password</span>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3 text-body" />
                <input type="password" className={cx(inputCls, "pl-9")} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="demo123" autoComplete="current-password" />
              </div>
            </label>
            {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
            <Button type="submit" className="w-full">Log in</Button>
          </form>
        </div>

        {/* demo accounts */}
        <div className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="text-xl font-bold">Demo accounts</h2>
          <p className="mt-1 text-sm text-body">Click an account to log in instantly.</p>
          <div className="mt-4 space-y-5">
            {(["farmer", "expert", "admin"] as Role[]).map((role) => {
              const M = ROLE_META[role];
              return (
                <div key={role}>
                  <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand">
                    <M.icon size={14} /> {M.label}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {accounts.filter((u) => u.role === role).map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          setUsername(u.username);
                          setPassword(u.password);
                          doLogin(u.username, u.password);
                        }}
                        className="flex items-center gap-3 rounded-xl border border-soft p-3 text-left hover:border-mint hover:bg-tint"
                      >
                        <span className={cx("flex h-9 w-9 items-center justify-center rounded-full text-white", M.color)}>
                          <M.icon size={16} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-ink">{u.name}</span>
                          <span className="block truncate text-xs text-body">
                            {u.username} · {u.status === "pending" ? "awaiting approval" : u.title ?? u.district}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
