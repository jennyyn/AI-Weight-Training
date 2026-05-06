export type FormLabel =
  | "good"
  | "knee_valgus"
  | "forward_lean"
  | "insufficient_depth"
  | "unknown";

export type ModalityKey = "computer_vision" | "emg" | "infrared";

export type EmgDisplayStatus = "good_form" | "bad_form" | "point_of_failure";

export interface EmgAnalysis {
  lstm: {
    good: number;
    bad: number;
  };
  displayStatus: EmgDisplayStatus;
  pointOfFailure: {
    proximity: number;
    likelySite: string;
  };
  activationSeries: { t: number; value: number }[];
}

export interface ThermalSeriesPoint {
  t: number;
  value: number;
}

export interface ThermalAnalysis {
  heatmapFailureIndex: number;
  series: ThermalSeriesPoint[];
  asymmetryScore: number;
  maxHotspotDeltaC: number;
  roiMeanDeltaC: number;
  dominantRegion: string;
}

export interface ModalitySnapshot {
  modality: ModalityKey;
  label: FormLabel;
  confidence: number;
  scores: Partial<Record<FormLabel, number>>;
  timestamp: string;
  frameId?: string;
  notes?: string;
  emg?: EmgAnalysis;
  thermal?: ThermalAnalysis;
}

export interface AggregatedSnapshot {
  label: FormLabel;
  confidence: number;
  weights: {
    computerVision: number;
    emg: number;
    infrared: number;
  };
  votes: Partial<Record<FormLabel, number>>;
  modalityLabels: Record<ModalityKey, FormLabel>;
  pointOfFailure: number;
  timestamp: string;
}
