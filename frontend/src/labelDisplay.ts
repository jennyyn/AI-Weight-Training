import type { FormLabel } from "./types";

const map: Record<FormLabel, string> = {
  good: "Good form",
  knee_valgus: "Knee valgus",
  forward_lean: "Forward lean",
  insufficient_depth: "Insufficient depth",
  unknown: "Unknown",
};

export function formatLabel(label: FormLabel): string {
  return map[label] ?? label;
}
