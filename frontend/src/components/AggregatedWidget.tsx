import type { AggregatedSnapshot } from "../types";
import { formatLabel } from "../labelDisplay";

type Props = {
  data: AggregatedSnapshot | null;
  error: string | null;
  loading: boolean;
};

export function AggregatedWidget({ data, error, loading }: Props) {
  return (
    <article
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        padding: "1.35rem 1.5rem",
        minHeight: 320,
        gridColumn: "1 / -1",
      }}
    >
      <header
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: "1rem",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: "var(--accent-fusion)",
              }}
            />
            <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700 }}>
              Fused result
            </h2>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--muted)" }}>CV + EMG + Thermal combined</p>
        </div>
      </header>

      {loading && (
        <p style={{ color: "var(--muted)" }}>Loading fusion…</p>
      )}
      {error && !loading && (
        <p style={{ color: "#f87171" }}>{error}</p>
      )}
      {!loading && !error && data && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1.25rem",
          }}
        >
          <div
            style={{
              padding: "14px 16px",
              borderRadius: 12,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--border)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--muted)",
                marginBottom: 8,
              }}
            >
              Final label
            </div>
            <div
              style={{
                fontSize: "1.65rem",
                fontWeight: 700,
                color: "var(--accent-fusion)",
                lineHeight: 1.15,
              }}
            >
              {formatLabel(data.label)}
            </div>
            <div style={{ marginTop: 10, fontSize: 12, color: "var(--muted)", fontFamily: '"JetBrains Mono", monospace' }}>
              Confidence {(data.confidence * 100).toFixed(1)}%
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--muted)",
                marginBottom: 6,
              }}
            >
              Point of failure
            </div>
            <div style={{ fontSize: "1.65rem", fontWeight: 700, color: data.pointOfFailure > 0.75 ? "#fca5a5" : "var(--text)" }}>
              {(data.pointOfFailure * 100).toFixed(0)}%
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--muted)",
                marginBottom: 6,
              }}
            >
              Sensors
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <span style={{ padding: "6px 10px", borderRadius: 8, fontSize: 12, border: "1px solid var(--accent-cv)", background: "#ffffff" }}>
                CV: {formatLabel(data.modalityLabels.computer_vision)}
              </span>
              <span style={{ padding: "6px 10px", borderRadius: 8, fontSize: 12, border: "1px solid var(--accent-emg)", background: "#ffffff" }}>
                EMG: {formatLabel(data.modalityLabels.emg)}
              </span>
              <span style={{ padding: "6px 10px", borderRadius: 8, fontSize: 12, border: "1px solid var(--accent-ir)", background: "#ffffff" }}>
                Thermal: {formatLabel(data.modalityLabels.infrared)}
              </span>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
