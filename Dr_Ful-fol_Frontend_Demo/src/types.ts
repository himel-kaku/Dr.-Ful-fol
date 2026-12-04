export type Role = "farmer" | "expert" | "admin";
export type CropId = "rice" | "potato" | "tomato";

export interface User {
  id: string;
  name: string;
  role: Role;
  username: string;
  password: string;
  district: string;
  phone: string;
  status: "active" | "pending" | "suspended";
  title?: string; // experts: job title
  specialties?: CropId[]; // experts
  qualification?: string; // experts (applications)
  joinedAt: string;
}

export interface Crop {
  id: CropId;
  name: string;
  bn: string;
  color: string;
}

export type TaskType = "prep" | "water" | "fertilizer" | "medicine" | "weeding" | "check" | "harvest";

/** A task in a crop event. `day` = days after the session start date. */
export interface EventTask {
  id: string;
  type: TaskType;
  title: string;
  detail: string;
  day: number;
  repeatEvery?: number; // repeat every N days…
  until?: number; // …until this day (inclusive)
}

export interface Stage {
  name: string;
  from: number;
  to: number;
}

export interface CropEvent {
  id: string;
  cropId: CropId;
  title: string;
  variety: string;
  season: string;
  region: string;
  startLabel: string; // what "day 0" means, e.g. "Transplanting day"
  durationDays: number;
  stages: Stage[];
  tasks: EventTask[];
  createdBy: string;
  version: number;
  updatedAt: string;
  changeNote?: string;
}

export interface CropSession {
  id: string;
  farmerId: string;
  eventId: string;
  plotName: string;
  startDate: string; // ISO yyyy-mm-dd
  createdAt: string;
  status: "active" | "completed";
  /** key: `${taskId}@${yyyy-mm-dd}` */
  progress: Record<string, "done" | "skipped">;
  /** treatment tasks added by an expert answer (day = days after startDate) */
  extraTasks: EventTask[];
}

export interface AiGuess {
  disease: string;
  confidence: number; // 0..1
}

export type CaseStatus = "assigned" | "need_info" | "answered" | "closed";

export interface Message {
  id: string;
  from: string; // user id
  text: string;
  at: string;
}

export interface CaseAnswer {
  expertId: string;
  disease: string;
  agreedWithAi: boolean;
  summary: string;
  steps: string[];
  at: string;
}

export interface DiseaseCase {
  id: string;
  farmerId: string;
  cropId: CropId;
  sessionId?: string;
  photos: string[];
  symptoms: string[];
  note: string;
  createdAt: string;
  status: CaseStatus;
  priority: "high" | "medium" | "low";
  aiGuesses: AiGuess[];
  assignedExpertId?: string;
  transfers: { from: string; to: string; reason: string; at: string }[];
  answer?: CaseAnswer;
  messages: Message[];
}

export interface Seed {
  id: string;
  cropId: CropId;
  name: string;
  tolerances: string[];
  duration: string;
  yieldInfo: string;
  regions: string[];
  seasons: string[];
  source: string;
  description: string;
  addedBy: string;
  addedAt: string;
}

export interface NewsPost {
  id: string;
  category: "seed" | "practice" | "advisory";
  title: string;
  body: string;
  cropIds: CropId[];
  regions: string[]; // empty = all
  authorId: string;
  at: string;
  seedId?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  text: string;
  link?: string;
  at: string;
  read: boolean;
}

export interface Settings {
  deadlineHours: number;
  maxReassign: number;
  aiThreshold: number; // percent
  quietHours: string;
}

export interface DB {
  version: number;
  dayOffset: number; // demo "jump to next day"
  users: User[];
  events: CropEvent[];
  sessions: CropSession[];
  cases: DiseaseCase[];
  seeds: Seed[];
  news: NewsPost[];
  notifications: AppNotification[];
  settings: Settings;
}
