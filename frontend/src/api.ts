import type { AggregatedSnapshot, ModalitySnapshot } from "./types";

const json = <T>(r: Response) => r.json() as Promise<T>;

export async function fetchModality(
  path: "computer-vision" | "emg" | "infrared",
): Promise<ModalitySnapshot> {
  const res = await fetch(`/api/modalities/${path}`);
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
  return json<ModalitySnapshot>(res);
}

export async function fetchAggregated(): Promise<AggregatedSnapshot> {
  const res = await fetch("/api/aggregated");
  if (!res.ok) throw new Error(`Failed to load aggregated: ${res.status}`);
  return json<AggregatedSnapshot>(res);
}
