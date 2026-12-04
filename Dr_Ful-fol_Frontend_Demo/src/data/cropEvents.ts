import type { Crop, CropEvent } from "../types";

export const CROPS: Crop[] = [
  { id: "rice", name: "Rice", bn: "ধান", color: "#2E8B57" },
  { id: "potato", name: "Potato", bn: "আলু", color: "#A0742C" },
  { id: "tomato", name: "Tomato", bn: "টমেটো", color: "#C2453B" },
];

export const cropName = (id: string) => CROPS.find((c) => c.id === id)?.name ?? id;

/**
 * DEMO crop schedules.
 * These are illustrative only, loosely based on common public guidance for Bangladesh
 * (e.g. split urea top-dressing for rice, regular irrigation for potato/tomato).
 * They are NOT agronomic advice: before real use, food experts must replace them with
 * verified schedules (e.g. from BRRI, BARI or DAE).
 */
export function seedCropEvents(updatedAt: string): CropEvent[] {
  return [
    {
      id: "ev-rice-aman",
      cropId: "rice",
      title: "Aman rice (transplanted)",
      variety: "Flood‑tolerant Aman rice (demo)",
      season: "Aman (Jul–Nov)",
      region: "Northern districts",
      startLabel: "Transplanting day",
      durationDays: 110,
      stages: [
        { name: "Establishment", from: 0, to: 14 },
        { name: "Tillering", from: 15, to: 45 },
        { name: "Panicle & flowering", from: 46, to: 80 },
        { name: "Ripening", from: 81, to: 104 },
        { name: "Harvest", from: 105, to: 110 },
      ],
      tasks: [
        { id: "r1", type: "prep", title: "Transplant seedlings", detail: "Plant 2–3 healthy seedlings per hill in rows.", day: 0 },
        { id: "r2", type: "fertilizer", title: "Basal fertilizer", detail: "Apply the basal dose (TSP, MoP, gypsum) as advised by your expert.", day: 0 },
        { id: "r3", type: "water", title: "Keep shallow water", detail: "Keep 2–5 cm standing water while seedlings establish.", day: 2, repeatEvery: 3, until: 14 },
        { id: "r4", type: "water", title: "Check water & irrigate", detail: "Irrigate when field water drops below the soil surface (alternate wetting & drying).", day: 17, repeatEvery: 5, until: 90 },
        { id: "r5", type: "fertilizer", title: "1st urea top‑dressing", detail: "First split of urea. Field should be moist, not flooded.", day: 15 },
        { id: "r6", type: "weeding", title: "First weeding", detail: "Remove weeds by hand or weeder.", day: 20 },
        { id: "r7", type: "fertilizer", title: "2nd urea top‑dressing", detail: "Second split of urea at active tillering.", day: 30 },
        { id: "r8", type: "weeding", title: "Second weeding", detail: "Weed again before the canopy closes.", day: 40 },
        { id: "r9", type: "fertilizer", title: "3rd urea top‑dressing", detail: "Final split, about 5–7 days before panicle initiation.", day: 45 },
        { id: "r10", type: "check", title: "Check for pests & disease", detail: "Look for leaf spots, stem borer and brown planthopper. Send a photo if unsure.", day: 7, repeatEvery: 7, until: 98 },
        { id: "r11", type: "water", title: "Drain the field", detail: "Stop irrigation and drain about 10–15 days before harvest.", day: 95 },
        { id: "r12", type: "harvest", title: "Harvest", detail: "Harvest when about 80% of grains are golden.", day: 105 },
      ],
      createdBy: "u-exp1",
      version: 2,
      updatedAt,
      changeNote: "Added alternate wetting & drying reminder",
    },
    {
      id: "ev-potato-rabi",
      cropId: "potato",
      title: "Potato (Rabi season)",
      variety: "Common table potato (demo)",
      season: "Rabi (Nov–Feb)",
      region: "Bogura, Rangpur, Munshiganj",
      startLabel: "Planting day",
      durationDays: 95,
      stages: [
        { name: "Sprouting", from: 0, to: 20 },
        { name: "Vegetative", from: 21, to: 45 },
        { name: "Tuber bulking", from: 46, to: 80 },
        { name: "Maturity", from: 81, to: 95 },
      ],
      tasks: [
        { id: "p1", type: "prep", title: "Plant seed tubers", detail: "Plant whole or cut tubers in rows on ridges.", day: 0 },
        { id: "p2", type: "fertilizer", title: "Basal fertilizer", detail: "Apply the basal dose during final land preparation, as advised.", day: 0 },
        { id: "p3", type: "water", title: "First light irrigation", detail: "Light irrigation in the furrows; do not flood the ridges.", day: 20 },
        { id: "p4", type: "weeding", title: "Weeding", detail: "Remove weeds between rows.", day: 25 },
        { id: "p5", type: "fertilizer", title: "Urea top‑dressing + earthing up", detail: "Apply remaining urea, then earth up the ridges.", day: 30 },
        { id: "p6", type: "water", title: "Furrow irrigation", detail: "Irrigate the furrows; keep soil moist but not waterlogged.", day: 40, repeatEvery: 15, until: 70 },
        { id: "p7", type: "check", title: "Late blight watch", detail: "Foggy, cold days raise late blight risk. Check leaves; send a photo if you see dark patches.", day: 28, repeatEvery: 5, until: 80 },
        { id: "p8", type: "water", title: "Stop irrigation", detail: "Stop irrigation about 10 days before haulm cutting.", day: 75 },
        { id: "p9", type: "harvest", title: "Cut haulms", detail: "Cut the plants above ground to let skins harden.", day: 85 },
        { id: "p10", type: "harvest", title: "Harvest tubers", detail: "Dig tubers about 7–10 days after haulm cutting.", day: 94 },
      ],
      createdBy: "u-exp1",
      version: 1,
      updatedAt,
    },
    {
      id: "ev-tomato-rabi",
      cropId: "tomato",
      title: "Tomato (winter, transplanted)",
      variety: "Winter tomato (demo)",
      season: "Rabi (Oct–Mar)",
      region: "All regions",
      startLabel: "Transplanting day",
      durationDays: 110,
      stages: [
        { name: "Establishment", from: 0, to: 14 },
        { name: "Vegetative", from: 15, to: 40 },
        { name: "Flowering & fruit set", from: 41, to: 70 },
        { name: "Harvesting", from: 71, to: 110 },
      ],
      tasks: [
        { id: "t1", type: "prep", title: "Transplant seedlings", detail: "Transplant 25–30 day old seedlings in the afternoon.", day: 0 },
        { id: "t2", type: "water", title: "Light irrigation", detail: "Water right after transplanting and keep soil moist.", day: 1 },
        { id: "t3", type: "water", title: "Regular irrigation", detail: "Irrigate the furrows; avoid wetting the leaves.", day: 7, repeatEvery: 7, until: 98 },
        { id: "t4", type: "weeding", title: "Weeding", detail: "Remove weeds and loosen the soil.", day: 15, repeatEvery: 15, until: 45 },
        { id: "t5", type: "fertilizer", title: "1st urea + MoP top‑dressing", detail: "First split top‑dressing, as advised by your expert.", day: 20 },
        { id: "t6", type: "prep", title: "Staking", detail: "Support plants with bamboo stakes.", day: 25 },
        { id: "t7", type: "fertilizer", title: "2nd top‑dressing", detail: "Second split top‑dressing.", day: 35 },
        { id: "t8", type: "fertilizer", title: "3rd top‑dressing", detail: "Final split at fruit setting.", day: 50 },
        { id: "t9", type: "check", title: "Check for leaf curl & blight", detail: "Look for curled yellow leaves, whiteflies or dark leaf spots.", day: 10, repeatEvery: 6, until: 100 },
        { id: "t10", type: "harvest", title: "Start harvesting", detail: "Pick fruits at the turning (pink) stage.", day: 72, repeatEvery: 4, until: 108 },
      ],
      createdBy: "u-exp2",
      version: 1,
      updatedAt,
    },
  ];
}
