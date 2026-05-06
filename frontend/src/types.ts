export type FormLabel =
  | "good"
  | "knee_valgus"
  | "forward_lean"
  | "insufficient_depth"
  | "unknown";

/** EMG one-shot LSTM + fatigue / PoF head (matches your pipeline contract). */
export type EmgDisplayStatus = "good_form" | "bad_form" | "point_of_failure";

export interface EmgAnalysis {
  /** LSTM softmax over good vs bad muscle-activation pattern */
  lstm: {
    good: number;
    bad: number;
  };
  /** Single headline state for the widget */
  displayStatus: EmgDisplayStatus;
  pointOfFailure: {
    /** 0–1 proximity to failure (muscle overload / breakdown) */
    proximity: number;
    /** Model hint for likely failure site */
    likelySite: string;
  };
  activationSeries: { t: number; value: number }[];
}

/** Thermal heatmap–derived metrics + rolling history for plotting */
export interface ThermalAnalysis {
  /** 0–1 index from heatmap features (higher → closer to failure) */
  heatmapFailureIndex: number;
  /** Recent failure-index trajectory (seconds since first sample in window) */
  series: { t: number; value: number }[];
  asymmetryScore: number;
  /** Hottest ROI vs baseline (°C) */
  maxHotspotDeltaC: number;
  roiMeanDeltaC: number;
  dominantRegion: string;
}

export interface ModalitySnapshot {
  modality: "computer_vision" | "emg" | "infrared";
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
  modalityLabels: {
    computer_vision: FormLabel;
    emg: FormLabel;
    infrared: FormLabel;
  };
  pointOfFailure: number;
  timestamp: string;
}
