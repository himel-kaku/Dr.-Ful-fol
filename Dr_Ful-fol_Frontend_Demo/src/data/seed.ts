import type { DB } from "../types";
import { seedCropEvents } from "./cropEvents";
import { addDays, toISODate } from "../lib/dates";

export const DATA_VERSION = 4;

/** Builds the starting dummy data. Dates are relative to the real "today". */
export function buildSeedData(): DB {
  const today = toISODate(new Date());
  const ago = (days: number, hours = 0) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(d.getHours() - hours);
    return d.toISOString();
  };

  return {
    version: DATA_VERSION,
    dayOffset: 0,
    users: [
      { id: "u-far1", name: "Rahim Uddin", role: "farmer", username: "rahim", password: "demo123", district: "Rangpur", phone: "01711-000001", status: "active", joinedAt: ago(120) },
      { id: "u-far2", name: "Rahima Begum", role: "farmer", username: "rahima", password: "demo123", district: "Bogura", phone: "01711-000002", status: "active", joinedAt: ago(60) },
      { id: "u-far3", name: "Jamal Mia", role: "farmer", username: "jamal", password: "demo123", district: "Jashore", phone: "01711-000003", status: "active", joinedAt: ago(15) },
      { id: "u-exp1", name: "Dr. Nasrin Akter", role: "expert", username: "nasrin", password: "demo123", district: "Dhaka", phone: "01811-000011", status: "active", title: "Plant pathologist", specialties: ["rice", "potato"], qualification: "PhD, Plant Pathology", joinedAt: ago(200) },
      { id: "u-exp2", name: "Hasan Mahmud", role: "expert", username: "hasan", password: "demo123", district: "Bogura", phone: "01811-000012", status: "active", title: "Agriculture officer", specialties: ["tomato", "potato", "rice"], qualification: "MSc, Horticulture", joinedAt: ago(150) },
      { id: "u-exp3", name: "Farhana Islam", role: "expert", username: "farhana", password: "demo123", district: "Mymensingh", phone: "01811-000013", status: "pending", title: "Agronomist", specialties: ["rice"], qualification: "MSc, Agronomy", joinedAt: ago(2) },
      { id: "u-exp4", name: "Sumon Das", role: "expert", username: "sumon", password: "demo123", district: "Rajshahi", phone: "01811-000014", status: "pending", title: "Sub‑assistant agriculture officer", specialties: ["tomato"], qualification: "Diploma in Agriculture", joinedAt: ago(1) },
      { id: "u-adm", name: "Admin", role: "admin", username: "admin", password: "demo123", district: "Dhaka", phone: "01911-000099", status: "active", joinedAt: ago(300) },
    ],
    events: seedCropEvents(ago(10)),
    sessions: [
      { id: "s-1", farmerId: "u-far1", eventId: "ev-rice-aman", plotName: "North paddy plot", startDate: addDays(today, -20), createdAt: ago(18), status: "active", progress: {}, extraTasks: [] },
      { id: "s-2", farmerId: "u-far1", eventId: "ev-potato-rabi", plotName: "Home‑side plot", startDate: addDays(today, -28), createdAt: ago(26), status: "active", progress: {}, extraTasks: [] },
      { id: "s-3", farmerId: "u-far2", eventId: "ev-tomato-rabi", plotName: "Tomato field", startDate: addDays(today, -34), createdAt: ago(33), status: "active", progress: {}, extraTasks: [] },
      { id: "s-4", farmerId: "u-far2", eventId: "ev-potato-rabi", plotName: "River‑side plot", startDate: addDays(today, -20), createdAt: ago(9), status: "active", progress: {}, extraTasks: [] },
    ],
    cases: [
      {
        id: "c-101", farmerId: "u-far1", cropId: "rice", sessionId: "s-1", photos: ["/samples/rice-leaf.svg"],
        symptoms: ["Spots on leaves", "Dry brown leaf edges"], note: "Small eye-shaped spots on many leaves since 3 days.",
        createdAt: ago(0, 3), status: "assigned", priority: "high",
        aiGuesses: [{ disease: "Rice blast", confidence: 0.71 }, { disease: "Brown spot", confidence: 0.18 }, { disease: "Bacterial leaf blight", confidence: 0.06 }],
        assignedExpertId: "u-exp1", transfers: [], messages: [],
      },
      {
        id: "c-102", farmerId: "u-far2", cropId: "tomato", sessionId: "s-3", photos: ["/samples/tomato-leaf.svg"],
        symptoms: ["Leaf curling", "Yellowing leaves", "Insects seen"], note: "Leaves curling upward, small white insects under leaves.",
        createdAt: ago(0, 6), status: "assigned", priority: "medium",
        aiGuesses: [{ disease: "Tomato leaf curl virus", confidence: 0.64 }, { disease: "Early blight", confidence: 0.2 }, { disease: "Bacterial wilt", confidence: 0.07 }],
        assignedExpertId: "u-exp2", transfers: [], messages: [],
      },
      {
        id: "c-103", farmerId: "u-far3", cropId: "potato", photos: ["/samples/potato-leaf.svg"],
        symptoms: ["Dark / rotting patches", "Wilting"], note: "Black patches after foggy days.",
        createdAt: ago(0, 9), status: "assigned", priority: "high",
        aiGuesses: [{ disease: "Late blight", confidence: 0.48 }, { disease: "Early blight", confidence: 0.27 }, { disease: "Bacterial wilt", confidence: 0.15 }],
        assignedExpertId: "u-exp1", transfers: [], messages: [],
      },
      {
        id: "c-090", farmerId: "u-far1", cropId: "potato", sessionId: "s-2", photos: ["/samples/potato-leaf.svg"],
        symptoms: ["Spots on leaves", "Yellowing leaves"], note: "Brown rings on lower leaves.",
        createdAt: ago(6), status: "answered", priority: "medium",
        aiGuesses: [{ disease: "Early blight", confidence: 0.66 }, { disease: "Late blight", confidence: 0.21 }, { disease: "Leaf roll virus", confidence: 0.05 }],
        assignedExpertId: "u-exp1", transfers: [],
        answer: {
          expertId: "u-exp1", disease: "Early blight", agreedWithAi: true,
          summary: "Confirmed: Early blight. It is still mild, so act now.",
          steps: [
            "Remove and destroy affected lower leaves.",
            "Avoid excess nitrogen; keep the field clean of crop waste.",
            "Apply a medicine recommended by DAE for early blight, following the label dose.",
            "Wear gloves and a mask while spraying.",
          ],
          at: ago(5, 20),
        },
        messages: [
          { id: "m1", from: "u-far1", text: "Should I spray today or wait?", at: ago(5, 18) },
          { id: "m2", from: "u-exp1", text: "Spray on a dry morning, not before rain.", at: ago(5, 17) },
        ],
      },
    ],
    seeds: [
      { id: "sd-1", cropId: "rice", name: "Flood‑tolerant Aman rice (demo)", tolerances: ["Flood / submergence"], duration: "≈ 140 days", yieldInfo: "Demo value", regions: ["Rangpur", "Sylhet", "Kurigram"], seasons: ["Aman"], source: "Demo data – replace with BRRI information", description: "Can survive short flash floods during early growth.", addedBy: "u-exp1", addedAt: ago(3) },
      { id: "sd-2", cropId: "rice", name: "Salt‑tolerant Boro rice (demo)", tolerances: ["Salinity"], duration: "≈ 145 days", yieldInfo: "Demo value", regions: ["Khulna", "Satkhira"], seasons: ["Boro"], source: "Demo data – replace with BRRI information", description: "For coastal fields with salty water.", addedBy: "u-exp1", addedAt: ago(20) },
      { id: "sd-3", cropId: "potato", name: "Late‑blight‑resistant potato (demo)", tolerances: ["Late blight resistance"], duration: "≈ 90 days", yieldInfo: "Demo value", regions: ["Bogura", "Rangpur", "Munshiganj"], seasons: ["Rabi"], source: "Demo data – replace with BARI information", description: "Less damage in foggy winters.", addedBy: "u-exp2", addedAt: ago(8) },
      { id: "sd-4", cropId: "tomato", name: "Heat‑tolerant summer tomato (demo)", tolerances: ["Heat"], duration: "≈ 100 days", yieldInfo: "Demo value", regions: ["All regions"], seasons: ["Summer"], source: "Demo data – replace with BARI information", description: "Sets fruit in hotter months.", addedBy: "u-exp2", addedAt: ago(30) },
    ],
    news: [
      { id: "n-1", category: "seed", title: "New flood‑tolerant Aman rice variety", body: "A rice variety that can survive short flash floods is now available at local seed dealers. Ask your expert if it suits your field.", cropIds: ["rice"], regions: [], authorId: "u-exp1", at: ago(3), seedId: "sd-1" },
      { id: "n-2", category: "advisory", title: "Foggy week ahead: watch for late blight", body: "Cold, foggy weather raises late blight risk in potato and tomato. Check leaves every 2–3 days and send a photo if you see dark patches.", cropIds: ["potato", "tomato"], regions: [], authorId: "u-exp2", at: ago(1) },
      { id: "n-3", category: "practice", title: "Save water with alternate wetting & drying", body: "Let the field dry until water is just below the soil surface, then irrigate again. This can save water without hurting yield.", cropIds: ["rice"], regions: [], authorId: "u-exp1", at: ago(7) },
      { id: "n-4", category: "seed", title: "Late‑blight‑resistant potato seed", body: "A potato variety with better resistance to late blight is being promoted for winter planting.", cropIds: ["potato"], regions: ["Bogura", "Rangpur"], authorId: "u-exp2", at: ago(8), seedId: "sd-3" },
    ],
    notifications: [
      { id: "nt-1", userId: "u-far1", text: "Dr. Nasrin Akter answered your potato case.", link: "/farmer/cases/c-090", at: ago(5, 20), read: true },
      { id: "nt-2", userId: "u-far1", text: "New: Flood‑tolerant Aman rice variety", link: "/farmer/news", at: ago(3), read: false },
      { id: "nt-3", userId: "u-exp1", text: "New high‑priority case: Rice (Rahim Uddin)", link: "/expert/cases/c-101", at: ago(0, 3), read: false },
      { id: "nt-4", userId: "u-adm", text: "2 new expert applications are waiting for approval.", link: "/admin/approvals", at: ago(1), read: false },
    ],
    settings: { deadlineHours: 6, maxReassign: 3, aiThreshold: 60, quietHours: "21:00–06:00" },
  };
}
