import type {
  AggregatedSnapshot,
  EmgAnalysis,
  EmgDisplayStatus,
  FormLabel,
  ModalityKey,
  ModalitySnapshot,
  ThermalAnalysis,
  ThermalSeriesPoint,
} from "./types.js";

const LABELS: FormLabel[] = [
  "good",
  "knee_valgus",
  "forward_lean",
  "insufficient_depth",
  "unknown",
];

const modalityBias: Record<ModalityKey, number> = {
  computer_vision: 0.02,
  emg: -0.03,
  infrared: 0.01,
};

const POF_PROXIMITY_THRESHOLD = 0.78;

let frameCounter = 1000;

/** Rolling thermal failure-index samples for dashboard chart */
const thermalSeries: ThermalSeriesPoint[] = [];
const MAX_THERMAL_POINTS = 56;
let thermalT0: number | null = null;
const emgActivationSeries: { t: number; value: number }[] = [];
const MAX_EMG_POINTS = 64;
let emgT0: number | null = null;

function softmax(logits: number[]): number[] {
  const max = Math.max(...logits);
  const exps = logits.map((z) => Math.exp(z - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

function pseudoLogits(t: number, key: ModalityKey): number[] {
  const b = modalityBias[key];
  return LABELS.map((_, i) => {
    const phase = (t * 0.7 + i * 1.1 + b * 20) % (Math.PI * 2);
    return Math.sin(phase) * 1.2 + (i === 0 ? 0.4 : 0) + b;
  });
}

function buildScores(probs: number[]): Partial<Record<FormLabel, number>> {
  const out: Partial<Record<FormLabel, number>> = {};
  LABELS.forEach((l, i) => {
    out[l] = probs[i];
  });
  return out;
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

function emgLstmAndPof(t: number): EmgAnalysis {
  const g0 = Math.sin(t * 0.55) * 0.35 + 0.5;
  const fatigue = (Math.sin(t * 0.31 + 1) * 0.5 + 0.5) * 0.95;
  const lstmRaw = [g0, 1 - g0];
  const [good, bad] = softmax([lstmRaw[0] * 2.2, lstmRaw[1] * 2.2]);

  const prox = clamp01(fatigue * 0.92 + Math.sin(t * 1.7) * 0.06);

  let displayStatus: EmgDisplayStatus;
  if (prox >= POF_PROXIMITY_THRESHOLD) {
    displayStatus = "point_of_failure";
  } else if (bad > good) {
    displayStatus = "bad_form";
  } else {
    displayStatus = "good_form";
  }

  const sites = [
    "vastus medialis",
    "vastus lateralis",
    "biceps femoris",
    "erector spinae (L)",
    "gastrocnemius",
  ] as const;
  const likelySite = sites[Math.floor((t * 13) % sites.length)];

  const now = Date.now() / 1000;
  if (emgT0 === null) emgT0 = now;
  const activation = clamp01(
    0.3 +
      prox * 0.55 +
      Math.sin(t * 1.4) * 0.12 +
      Math.sin(t * 0.47 + 1.2) * 0.08,
  );
  emgActivationSeries.push({ t: now - emgT0, value: activation });
  while (emgActivationSeries.length > MAX_EMG_POINTS) emgActivationSeries.shift();

  return {
    lstm: { good, bad },
    displayStatus,
    pointOfFailure: {
      proximity: prox,
      likelySite,
    },
    activationSeries: emgActivationSeries.map((p) => ({ ...p })),
  };
}

function seedThermalIfEmpty(): void {
  if (thermalSeries.length > 0) return;
  thermalT0 = Date.now() / 1000 - 24;
  for (let i = 0; i < 24; i++) {
    const v = clamp01(0.22 + Math.sin(i * 0.42) * 0.18 + (i / 48) * 0.12);
    thermalSeries.push({ t: i * 0.5, value: v });
  }
}

function buildThermalAnalysis(failureIndex: number): ThermalAnalysis {
  const now = Date.now() / 1000;
  seedThermalIfEmpty();
  if (thermalT0 === null) thermalT0 = now;

  thermalSeries.push({ t: now - thermalT0, value: failureIndex });
  while (thermalSeries.length > MAX_THERMAL_POINTS) thermalSeries.shift();

  const asymmetryScore = clamp01(
    0.35 + Math.sin(now * 0.4) * 0.25 + failureIndex * 0.25,
  );

  const regions = [
    "knee (L)",
    "knee (R)",
    "quadriceps",
    "lumbar",
    "gastrocnemius",
  ] as const;
  const dominantRegion =
    regions[Math.floor((failureIndex * 7 + now) % regions.length)];

  return {
    heatmapFailureIndex: failureIndex,
    series: thermalSeries.map((p) => ({ ...p })),
    asymmetryScore,
    maxHotspotDeltaC: 0.8 + failureIndex * 2.4 + Math.sin(now) * 0.15,
    roiMeanDeltaC: 0.25 + failureIndex * 0.9,
    dominantRegion,
  };
}

export function snapshotForModality(key: ModalityKey): ModalitySnapshot {
  const t = Date.now() / 1000;
  const logits = pseudoLogits(t, key);
  const probs = softmax(logits);
  const bestIdx = probs.indexOf(Math.max(...probs));
  const label = LABELS[bestIdx];
  frameCounter += 1;

  const notes =
    key === "computer_vision"
      ? "OpenPose-style keypoints; temporal smoothing on."
      : key === "emg"
        ? "One-shot LSTM on muscle activation; PoF from overload head."
        : "Heatmap-derived fatigued-region index vs baseline.";

  const base: ModalitySnapshot = {
    modality: key,
    label,
    confidence: probs[bestIdx],
    scores: buildScores(probs),
    timestamp: new Date().toISOString(),
    frameId: String(frameCounter),
    notes,
  };

  if (key === "emg") {
    base.emg = emgLstmAndPof(t);
  }

  if (key === "infrared") {
    const failIdx = clamp01(
      0.28 +
        (1 + Math.sin(t * 0.38)) * 0.22 +
        (1 + Math.sin(t * 0.91 + 2)) * 0.12,
    );
    base.thermal = buildThermalAnalysis(failIdx);
  }

  return base;
}

export function fuseSnapshots(
  cv: ModalitySnapshot,
  emg: ModalitySnapshot,
  ir: ModalitySnapshot,
  weights: AggregatedSnapshot["weights"],
): AggregatedSnapshot {
  const wSum =
    weights.computerVision + weights.emg + weights.infrared || 1;
  const wCv = weights.computerVision / wSum;
  const wEmg = weights.emg / wSum;
  const wIr = weights.infrared / wSum;

  const fused: Partial<Record<FormLabel, number>> = {};
  for (const l of LABELS) {
    const a = cv.scores[l] ?? 0;
    const b = emg.scores[l] ?? 0;
    const c = ir.scores[l] ?? 0;
    fused[l] = wCv * a + wEmg * b + wIr * c;
  }

  let best: FormLabel = "unknown";
  let max = -1;
  for (const l of LABELS) {
    const v = fused[l] ?? 0;
    if (v > max) {
      max = v;
      best = l;
    }
  }

  return {
    label: best,
    confidence: max,
    weights,
    votes: fused,
    modalityLabels: {
      computer_vision: cv.label,
      emg: emg.label,
      infrared: ir.label,
    },
    pointOfFailure: clamp01(
      (emg.emg?.pointOfFailure.proximity ?? 0) * 0.5 +
        (ir.thermal?.heatmapFailureIndex ?? 0) * 0.35 +
        ((cv.scores.good ? 1 - cv.scores.good : 0.4) as number) * 0.15,
    ),
    timestamp: new Date().toISOString(),
  };
}

export const defaultFusionWeights: AggregatedSnapshot["weights"] = {
  computerVision: 0.45,
  emg: 0.3,
  infrared: 0.25,
};
