import type { CropEvent, CropSession, EventTask, Stage } from "../types";
import { addDays, diffDays } from "./dates";

export interface DayTask {
  task: EventTask;
  date: string;
  day: number; // days after start
  key: string;
  status?: "done" | "skipped";
  isTreatment: boolean;
}

function occursOn(task: EventTask, day: number): boolean {
  if (day < task.day) return false;
  if (!task.repeatEvery) return day === task.day;
  const until = task.until ?? task.day;
  return day <= until && (day - task.day) % task.repeatEvery === 0;
}

export function allTasks(session: CropSession, event: CropEvent): { task: EventTask; isTreatment: boolean }[] {
  return [
    ...event.tasks.map((task) => ({ task, isTreatment: false })),
    ...session.extraTasks.map((task) => ({ task, isTreatment: true })),
  ];
}

export function tasksOnDate(session: CropSession, event: CropEvent, date: string): DayTask[] {
  const day = diffDays(session.startDate, date);
  if (day < 0 || day > event.durationDays) return [];
  return allTasks(session, event)
    .filter(({ task }) => occursOn(task, day))
    .map(({ task, isTreatment }) => {
      const key = `${task.id}@${date}`;
      return { task, date, day, key, status: session.progress[key], isTreatment };
    })
    .sort((a, b) => Number(b.isTreatment) - Number(a.isTreatment));
}

export function upcomingDays(session: CropSession, event: CropEvent, today: string, count = 7) {
  return Array.from({ length: count }, (_, i) => {
    const date = addDays(today, i);
    return { date, day: diffDays(session.startDate, date), tasks: tasksOnDate(session, event, date) };
  });
}

export function dayNumber(session: CropSession, today: string) {
  return diffDays(session.startDate, today);
}

export function currentStage(event: CropEvent, day: number): Stage | undefined {
  return event.stages.find((s) => day >= s.from && day <= s.to) ?? (day > event.durationDays ? event.stages[event.stages.length - 1] : undefined);
}

export function progressPct(event: CropEvent, day: number) {
  return Math.max(0, Math.min(100, Math.round((day / event.durationDays) * 100)));
}

/** Number of times a task happens in total (for the event editor). */
export function occurrenceCount(task: EventTask) {
  if (!task.repeatEvery) return 1;
  return Math.floor(((task.until ?? task.day) - task.day) / task.repeatEvery) + 1;
}

export function repeatLabel(task: EventTask) {
  if (!task.repeatEvery) return `Day ${task.day}`;
  return `Day ${task.day}–${task.until} · every ${task.repeatEvery} d`;
}
