/**
 * Mock API. Every screen calls these functions instead of touching data directly.
 * When the real backend is ready, replace the bodies with fetch() calls.
 */
import type { CaseAnswer, CropEvent, CropId, DB, DiseaseCase, EventTask, NewsPost, Seed, Settings, TaskType } from "../types";
import { getDB, update, setCurrentUser, uid, resetDemo as reset } from "./store";
import { demoNow, demoToday, diffDays } from "./dates";
import { fakeDiagnose, isHighRisk } from "./ai";
import { cropName } from "../data/cropEvents";
import { tasksOnDate } from "./schedule";

const now = (db: DB) => demoNow(db.dayOffset);

function notify(db: DB, userId: string, text: string, link?: string) {
  db.notifications.unshift({ id: uid("nt"), userId, text, link, at: now(db), read: false });
}

const userName = (db: DB, id?: string) => db.users.find((u) => u.id === id)?.name ?? "Unknown";

// ---------------------------------------------------------------- auth
export function login(username: string, password: string): { ok: true; role: string } | { ok: false; error: string } {
  const u = getDB().users.find((x) => x.username.toLowerCase() === username.trim().toLowerCase());
  if (!u || u.password !== password) return { ok: false, error: "Wrong username or password." };
  if (u.status === "pending") return { ok: false, error: "This expert account is waiting for admin approval." };
  if (u.status === "suspended") return { ok: false, error: "This account is suspended. Contact the admin." };
  setCurrentUser(u.id);
  return { ok: true, role: u.role };
}

export function logout() {
  setCurrentUser(null);
}

// ---------------------------------------------------------------- expert matching
function pickExpert(db: DB, cropId: CropId, exclude: string[] = []): string | undefined {
  const experts = db.users.filter((u) => u.role === "expert" && u.status === "active" && !exclude.includes(u.id));
  const load = (id: string) => db.cases.filter((c) => c.assignedExpertId === id && (c.status === "assigned" || c.status === "need_info")).length;
  const ranked = experts
    .map((e) => ({ e, match: e.specialties?.includes(cropId) ? 1 : 0, load: load(e.id) }))
    .sort((a, b) => b.match - a.match || a.load - b.load);
  return ranked[0]?.e.id;
}

// ---------------------------------------------------------------- farmer: cases
export function submitCase(farmerId: string, input: { cropId: CropId; sessionId?: string; photos: string[]; symptoms: string[]; note: string }): DiseaseCase {
  let created!: DiseaseCase;
  update((db) => {
    const aiGuesses = fakeDiagnose(input.cropId, input.symptoms, input.note);
    const top = aiGuesses[0];
    const priority: DiseaseCase["priority"] =
      isHighRisk(input.cropId, top.disease) ? "high" : top.confidence * 100 < db.settings.aiThreshold ? "medium" : "low";
    const expertId = pickExpert(db, input.cropId);
    created = {
      id: "c-" + Math.floor(200 + Math.random() * 800),
      farmerId,
      cropId: input.cropId,
      sessionId: input.sessionId || undefined,
      photos: input.photos,
      symptoms: input.symptoms,
      note: input.note,
      createdAt: now(db),
      status: "assigned",
      priority,
      aiGuesses,
      assignedExpertId: expertId,
      transfers: [],
      messages: [],
    };
    db.cases.unshift(created);
    if (expertId) notify(db, expertId, `New ${priority}-priority case: ${cropName(input.cropId)} (${userName(db, farmerId)})`, `/expert/cases/${created.id}`);
    return db;
  });
  return created;
}

export function sendMessage(caseId: string, fromId: string, text: string) {
  update((db) => {
    const c = db.cases.find((x) => x.id === caseId);
    if (!c) return db;
    c.messages.push({ id: uid("m"), from: fromId, text, at: now(db) });
    if (fromId === c.farmerId) {
      if (c.status === "need_info") c.status = "assigned";
      if (c.assignedExpertId) notify(db, c.assignedExpertId, `${userName(db, fromId)} replied on case ${c.id}`, `/expert/cases/${c.id}`);
    } else {
      notify(db, c.farmerId, `${userName(db, fromId)} sent you a message`, `/farmer/cases/${c.id}`);
    }
    return db;
  });
}

// ---------------------------------------------------------------- expert: cases
export function requestInfo(caseId: string, expertId: string, text: string) {
  update((db) => {
    const c = db.cases.find((x) => x.id === caseId);
    if (!c) return db;
    c.status = "need_info";
    c.messages.push({ id: uid("m"), from: expertId, text, at: now(db) });
    notify(db, c.farmerId, `The expert needs more information about your ${cropName(c.cropId)} case`, `/farmer/cases/${c.id}`);
    return db;
  });
}

export function answerCase(
  caseId: string,
  expertId: string,
  answer: Omit<CaseAnswer, "expertId" | "at">,
  followUp: { offset: number; type: TaskType; title: string; detail: string }[],
) {
  update((db) => {
    const c = db.cases.find((x) => x.id === caseId);
    if (!c) return db;
    c.status = "answered";
    c.answer = { ...answer, expertId, at: now(db) };
    let added = 0;
    const s = c.sessionId ? db.sessions.find((x) => x.id === c.sessionId) : undefined;
    if (s && followUp.length) {
      const today = demoToday(db.dayOffset);
      const day = diffDays(s.startDate, today);
      for (const f of followUp) {
        s.extraTasks.push({ id: uid("tr"), type: f.type, title: f.title, detail: f.detail, day: day + f.offset });
        added++;
      }
    }
    notify(
      db,
      c.farmerId,
      `${userName(db, expertId)} confirmed: ${answer.disease}.` + (added ? ` ${added} treatment tasks added to your crop session.` : ""),
      `/farmer/cases/${c.id}`,
    );
    return db;
  });
}

export function transferCase(caseId: string, fromId: string, toId: string | "auto", reason: string): string | undefined {
  let target: string | undefined;
  update((db) => {
    const c = db.cases.find((x) => x.id === caseId);
    if (!c) return db;
    const exclude = [fromId, ...c.transfers.map((t) => t.from)];
    target = toId === "auto" ? pickExpert(db, c.cropId, exclude) : toId;
    if (!target) return db;
    c.transfers.push({ from: fromId, to: target, reason, at: now(db) });
    c.assignedExpertId = target;
    c.status = "assigned";
    notify(db, target, `Case ${c.id} was transferred to you (${reason})`, `/expert/cases/${c.id}`);
    if (c.transfers.length >= db.settings.maxReassign) {
      db.users.filter((u) => u.role === "admin").forEach((a) => notify(db, a.id, `Case ${c.id} reached the reassignment limit – please check`, "/admin"));
    }
    return db;
  });
  return target;
}

/** Demo: pretend the deadline passed on the oldest waiting case and move it to the next expert. */
export function simulateDeadline(): string {
  const db = getDB();
  const waiting = db.cases.filter((c) => c.status === "assigned").sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
  if (!waiting || !waiting.assignedExpertId) return "No waiting cases to reassign.";
  const to = transferCase(waiting.id, waiting.assignedExpertId, "auto", `No answer within ${db.settings.deadlineHours} h`);
  return to ? `Case ${waiting.id} moved from ${userName(db, waiting.assignedExpertId)} to ${userName(getDB(), to)}.` : "No other expert available.";
}

// ---------------------------------------------------------------- crop sessions
export function createSession(farmerId: string, eventId: string, plotName: string, startDate: string) {
  const id = uid("s");
  update((db) => {
    db.sessions.unshift({ id, farmerId, eventId, plotName, startDate, createdAt: now(db), status: "active", progress: {}, extraTasks: [] });
    return db;
  });
  return id;
}

export function setTaskStatus(sessionId: string, key: string, status?: "done" | "skipped") {
  update((db) => {
    const s = db.sessions.find((x) => x.id === sessionId);
    if (!s) return db;
    if (status) s.progress[key] = status;
    else delete s.progress[key];
    return db;
  });
}

export function endSession(sessionId: string) {
  update((db) => {
    const s = db.sessions.find((x) => x.id === sessionId);
    if (s) s.status = "completed";
    return db;
  });
}

/** Demo: move the calendar forward one day and send each farmer today's tasks. */
export function nextDay() {
  update((db) => {
    db.dayOffset += 1;
    const today = demoToday(db.dayOffset);
    for (const s of db.sessions.filter((x) => x.status === "active")) {
      const ev = db.events.find((e) => e.id === s.eventId);
      if (!ev) continue;
      const t = tasksOnDate(s, ev, today);
      if (t.length) notify(db, s.farmerId, `Today on ${s.plotName}: ${t.map((x) => x.task.title).join(", ")}`, `/farmer/sessions/${s.id}`);
    }
    return db;
  });
}

// ---------------------------------------------------------------- crop events (expert)
export function saveEvent(ev: CropEvent, changeNote: string) {
  update((db) => {
    const i = db.events.findIndex((e) => e.id === ev.id);
    const next = { ...ev, version: i >= 0 ? db.events[i].version + 1 : 1, updatedAt: now(db), changeNote };
    if (i >= 0) db.events[i] = next;
    else db.events.push(next);
    return db;
  });
}

export function cloneEvent(id: string, by: string): string {
  const nid = uid("ev");
  update((db) => {
    const src = db.events.find((e) => e.id === id);
    if (!src) return db;
    db.events.push({ ...structuredClone(src), id: nid, title: src.title + " (copy)", version: 1, createdBy: by, updatedAt: now(db), changeNote: "Copied" });
    return db;
  });
  return nid;
}

export function newTask(partial: Partial<EventTask>): EventTask {
  return { id: uid("tk"), type: "water", title: "", detail: "", day: 0, ...partial };
}

// ---------------------------------------------------------------- seeds & news
export function addSeed(seed: Omit<Seed, "id" | "addedAt">, announce: boolean) {
  update((db) => {
    const id = uid("sd");
    db.seeds.unshift({ ...seed, id, addedAt: now(db) });
    if (announce) {
      const post: NewsPost = {
        id: uid("n"), category: "seed", title: `New seed: ${seed.name}`, body: seed.description,
        cropIds: [seed.cropId], regions: [], authorId: seed.addedBy, at: now(db), seedId: id,
      };
      db.news.unshift(post);
      notifyFarmers(db, post);
    }
    return db;
  });
}

export function postNews(post: Omit<NewsPost, "id" | "at">) {
  update((db) => {
    const p = { ...post, id: uid("n"), at: now(db) };
    db.news.unshift(p);
    notifyFarmers(db, p);
    return db;
  });
}

function notifyFarmers(db: DB, post: NewsPost) {
  const farmers = db.users.filter((u) => u.role === "farmer" && u.status === "active");
  for (const f of farmers) {
    const crops = new Set(db.sessions.filter((s) => s.farmerId === f.id).map((s) => db.events.find((e) => e.id === s.eventId)?.cropId));
    const cropOk = post.cropIds.length === 0 || post.cropIds.some((c) => crops.has(c));
    const regionOk = post.regions.length === 0 || post.regions.includes(f.district);
    if (cropOk && regionOk) notify(db, f.id, `${post.category === "advisory" ? "Advisory" : "New"}: ${post.title}`, "/farmer/news");
  }
}

// ---------------------------------------------------------------- notifications
export function markAllRead(userId: string) {
  update((db) => {
    db.notifications.forEach((n) => {
      if (n.userId === userId) n.read = true;
    });
    return db;
  });
}

// ---------------------------------------------------------------- admin
export function approveExpert(id: string) {
  update((db) => {
    const u = db.users.find((x) => x.id === id);
    if (u) u.status = "active";
    return db;
  });
}

export function rejectExpert(id: string) {
  update((db) => {
    db.users = db.users.filter((x) => x.id !== id);
    return db;
  });
}

export function setUserStatus(id: string, status: "active" | "suspended") {
  update((db) => {
    const u = db.users.find((x) => x.id === id);
    if (u) u.status = status;
    return db;
  });
}

export function saveSettings(s: Settings) {
  update((db) => {
    db.settings = s;
    return db;
  });
}

export const resetDemo = reset;
