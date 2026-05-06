import type { AggregatedSnapshot, ModalitySnapshot } from "./types.js";
import {
  defaultFusionWeights,
  fuseSnapshots,
  snapshotForModality,
} from "./mockPipeline.js";

export type ModalityBundle = {
  computer_vision: ModalitySnapshot;
  emg: ModalitySnapshot;
  infrared: ModalitySnapshot;
  aggregated: AggregatedSnapshot;
};

let cache: ModalityBundle | null = null;
let cacheAt = 0;

/** Bundles modalities so parallel HTTP requests see one coherent frame. */
const STALE_MS = 250;

export function getModalityBundle(): ModalityBundle {
  const now = Date.now();
  if (!cache || now - cacheAt > STALE_MS) {
    const weights: AggregatedSnapshot["weights"] = defaultFusionWeights;
    const computer_vision = snapshotForModality("computer_vision");
    const emg = snapshotForModality("emg");
    const infrared = snapshotForModality("infrared");
    const aggregated = fuseSnapshots(computer_vision, emg, infrared, weights);
    cache = { computer_vision, emg, infrared, aggregated };
    cacheAt = now;
  }
  return cache;
}
