import type { CropId, TaskType } from "../types";

export const SYMPTOMS = [
  "Spots on leaves",
  "Yellowing leaves",
  "Wilting",
  "Leaf curling",
  "Dark / rotting patches",
  "Dry brown leaf edges",
  "Insects seen",
] as const;

interface DiseaseInfo {
  name: string;
  symptoms: string[]; // which symptoms point to it
  highRisk?: boolean;
}

/** Common diseases per crop used by the FAKE AI in this demo. */
export const DISEASES: Record<CropId, DiseaseInfo[]> = {
  rice: [
    { name: "Rice blast", symptoms: ["Spots on leaves", "Dry brown leaf edges"], highRisk: true },
    { name: "Bacterial leaf blight", symptoms: ["Yellowing leaves", "Dry brown leaf edges", "Wilting"], highRisk: true },
    { name: "Brown spot", symptoms: ["Spots on leaves", "Yellowing leaves"] },
    { name: "Sheath blight", symptoms: ["Dark / rotting patches", "Spots on leaves"] },
    { name: "Tungro", symptoms: ["Yellowing leaves", "Insects seen", "Leaf curling"] },
  ],
  potato: [
    { name: "Late blight", symptoms: ["Dark / rotting patches", "Spots on leaves", "Wilting"], highRisk: true },
    { name: "Early blight", symptoms: ["Spots on leaves", "Yellowing leaves"] },
    { name: "Bacterial wilt", symptoms: ["Wilting"], highRisk: true },
    { name: "Leaf roll virus", symptoms: ["Leaf curling", "Yellowing leaves", "Insects seen"] },
  ],
  tomato: [
    { name: "Tomato leaf curl virus", symptoms: ["Leaf curling", "Yellowing leaves", "Insects seen"] },
    { name: "Early blight", symptoms: ["Spots on leaves", "Yellowing leaves", "Dry brown leaf edges"] },
    { name: "Late blight", symptoms: ["Dark / rotting patches", "Spots on leaves"], highRisk: true },
    { name: "Bacterial wilt", symptoms: ["Wilting"], highRisk: true },
  ],
};

export const SAFE_FIRST_STEPS = [
  "Remove and destroy badly affected leaves; don’t leave them in the field.",
  "Avoid watering over the leaves; water at the base or in furrows.",
  "Don’t spray any medicine until the expert confirms the disease.",
  "Wash hands and tools after touching sick plants.",
];

export interface TreatmentTemplate {
  id: string;
  disease: string;
  summary: string;
  steps: string[];
  followUp: { offset: number; type: TaskType; title: string; detail: string }[];
}

/**
 * DEMO treatment templates. Text is generic and non‑chemical first.
 * Real products and doses must be filled in by qualified experts using official guidelines.
 */
export function templatesFor(disease: string): TreatmentTemplate {
  const generic: TreatmentTemplate = {
    id: "tpl-" + disease.toLowerCase().replace(/\s+/g, "-"),
    disease,
    summary: `Confirmed: ${disease}. Start with field hygiene, then treat as advised below.`,
    steps: [
      "Remove and destroy affected leaves or plants.",
      "Improve drainage and air flow; avoid excess nitrogen fertilizer.",
      `Apply a medicine recommended by DAE for ${disease}, following the label dose and safety instructions.`,
      "Wear gloves and a mask while spraying; keep the waiting period before harvest.",
    ],
    followUp: [
      { offset: 0, type: "medicine", title: `Treatment for ${disease}`, detail: "Apply the treatment your expert confirmed." },
      { offset: 5, type: "check", title: "Check if crop improved", detail: "Take a new photo and update your case." },
      { offset: 7, type: "medicine", title: "Second treatment (if needed)", detail: "Repeat only if the expert advised it." },
    ],
  };
  if (/virus|tungro/i.test(disease)) {
    generic.steps = [
      "Pull out and destroy infected plants early to stop spread.",
      "Control the insects that spread the virus (e.g. whiteflies, leafhoppers) as advised by DAE.",
      "Use yellow sticky traps around the field.",
      "Next season, use resistant varieties and healthy seedlings.",
    ];
    generic.followUp = [
      { offset: 0, type: "medicine", title: "Remove infected plants + insect control", detail: "Follow the expert’s steps." },
      { offset: 4, type: "check", title: "Check for new infected plants", detail: "Remove any new ones." },
    ];
  }
  return generic;
}
