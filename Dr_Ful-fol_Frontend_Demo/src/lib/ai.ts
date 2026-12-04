import type { AiGuess, CropId } from "../types";
import { DISEASES } from "../data/diseases";

/**
 * FAKE AI for the demo. It scores each known disease of the crop by how many of the
 * farmer's ticked symptoms match, then returns the top 3 with made-up confidences.
 * Replace with a call to the real model service later.
 */
export function fakeDiagnose(cropId: CropId, symptoms: string[], note: string): AiGuess[] {
  const list = DISEASES[cropId];
  const text = note.toLowerCase();
  const scored = list.map((d, i) => {
    let score = 0.4 + (list.length - i) * 0.05; // small prior for common diseases
    for (const s of symptoms) if (d.symptoms.includes(s)) score += 1;
    if (text.includes(d.name.split(" ")[0].toLowerCase())) score += 0.5;
    if (/curl/.test(text) && d.symptoms.includes("Leaf curling")) score += 0.4;
    if (/spot/.test(text) && d.symptoms.includes("Spots on leaves")) score += 0.4;
    if (/(wilt|droop)/.test(text) && d.symptoms.includes("Wilting")) score += 0.4;
    return { disease: d.name, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 3);
  // softmax-like spread, capped so the AI never looks "certain"
  const exps = top.map((t) => Math.exp(t.score * 0.9));
  const sum = exps.reduce((a, b) => a + b, 0) + 1.2;
  return top.map((t, i) => ({ disease: t.disease, confidence: Math.max(0.03, Math.min(0.86, exps[i] / sum)) }));
}

export function isHighRisk(cropId: CropId, disease: string) {
  return !!DISEASES[cropId].find((d) => d.name === disease)?.highRisk;
}
