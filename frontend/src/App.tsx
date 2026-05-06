import { useEffect, useState } from "react";
import type { AggregatedSnapshot, ModalitySnapshot } from "./types";
import { fetchAggregated, fetchModality } from "./api";
import { ModalityWidget } from "./components/ModalityWidget";
import { EmgWidget } from "./components/EmgWidget";
import { ThermalWidget } from "./components/ThermalWidget";
import { AggregatedWidget } from "./components/AggregatedWidget";

type LoadState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
};

const POLL_MS = 2000;

export function App() {
  const [cv, setCv] = useState<LoadState<ModalitySnapshot>>({
    data: null,
    error: null,
    loading: true,
  });
  const [emg, setEmg] = useState<LoadState<ModalitySnapshot>>({
    data: null,
    error: null,
    loading: true,
  });
  const [ir, setIr] = useState<LoadState<ModalitySnapshot>>({
    data: null,
    error: null,
    loading: true,
  });
  const [agg, setAgg] = useState<LoadState<AggregatedSnapshot>>({
    data: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      const [rCv, rEmg, rIr, rAgg] = await Promise.allSettled([
        fetchModality("computer-vision"),
        fetchModality("emg"),
        fetchModality("infrared"),
        fetchAggregated(),
      ]);

      if (cancelled) return;

      const handle = <T,>(
        result: PromiseSettledResult<T>,
        setter: React.Dispatch<React.SetStateAction<LoadState<T>>>,
      ) => {
        if (result.status === "fulfilled") {
          setter({ data: result.value, error: null, loading: false });
        } else {
          const msg =
            result.reason instanceof Error
              ? result.reason.message
              : "Request failed";
          setter((prev) => ({
            data: prev.data,
            error: msg,
            loading: false,
          }));
        }
      };

      handle(rCv, setCv);
      handle(rEmg, setEmg);
      handle(rIr, setIr);
      handle(rAgg, setAgg);
    };

    void run();
    const id = window.setInterval(() => {
      void run();
    }, POLL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return (
    <div style={{ padding: "2rem clamp(1rem, 4vw, 3rem)", maxWidth: 1200, margin: "0 auto" }}>
      <header style={{ marginBottom: "2rem" }}>
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(1.5rem, 3vw, 2rem)",
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          Squat form classification
        </h1>
        <p style={{ margin: "0.5rem 0 0", color: "var(--muted)", maxWidth: 560 }}>
          Live readout for computer vision, EMG, and infrared modalities, plus
          the fused ensemble. Wire your pipelines to the Node API under{" "}
          <code style={{ fontSize: 13, color: "var(--accent-cv)" }}>/api</code>
          .
        </p>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1.25rem",
        }}
      >
        <ModalityWidget
          title="Computer vision"
          subtitle="Pose / keypoint–based classifier"
          accent="var(--accent-cv)"
          data={cv.data}
          error={cv.error}
          loading={cv.loading}
        />
        <EmgWidget data={emg.data} error={emg.error} loading={emg.loading} />
        <ThermalWidget data={ir.data} error={ir.error} loading={ir.loading} />
        <AggregatedWidget
          data={agg.data}
          error={agg.error}
          loading={agg.loading}
        />
      </section>
    </div>
  );
}
