import type { ModalitySnapshot } from "../types";
import { ConfidenceBar } from "./ConfidenceBar";

type Props = {
  data: ModalitySnapshot | null;
  error: string | null;
  loading: boolean;
};

const accent = "var(--accent-emg)";

function SingleLineChart({ series }: { series: { t: number; value: number }[] }) {
  if (series.length < 2) {
    return <div style={{ color: "var(--muted)", fontSize: 12 }}>Collecting data...</div>;
  }
  const W = 320;
  const H = 96;
  const pad = 8;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;
  const min = 0;
  const max = 1;
  const x = (i: number) => pad + (i / (series.length - 1)) * innerW;
  const y = (v: number) => pad + innerH * (1 - (v - min) / (max - min || 1));
  const d = series
    .map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(2)} ${y(p.value).toFixed(2)}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ borderRadius: 8 }}>
      <rect x={pad} y={pad} width={innerW} height={innerH} fill="rgba(255,255,255,0.04)" rx={6} />
      <path d={d} fill="none" stroke={accent} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

export function EmgWidget({ data, error, loading }: Props) {
  const emg = data?.emg;

  return (
    <article
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        padding: "1.25rem 1.35rem",
        minHeight: 300,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header style={{ marginBottom: "0.9rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 4,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: accent,
            }}
          />
          <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 600 }}>
            EMG
          </h2>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>
          Single live muscle activation, good/bad %, and point of failure
        </p>
      </header>

      {loading && (
        <p style={{ color: "var(--muted)", margin: "auto 0", fontSize: 14 }}>
          Loading…
        </p>
      )}
      {error && !loading && (
        <p style={{ color: "#f87171", margin: "auto 0", fontSize: 13 }}>
          {error}
        </p>
      )}

      {!loading && !error && data && (
        <>
          {emg ? (
            <>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 6 }}>
                  Live muscle activation:{" "}
                  <strong style={{ color: "var(--text)" }}>
                    {((emg.activationSeries.at(-1)?.value ?? 0) * 100).toFixed(0)}%
                  </strong>
                </div>
                <SingleLineChart series={emg.activationSeries} />
              </div>

              <div style={{ marginBottom: 12 }}>
                <div
                  style={{
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--muted)",
                    marginBottom: 4,
                  }}
                >
                  Good vs bad form
                </div>
                <ConfidenceBar
                  label="Good"
                  value={emg.lstm.good}
                  accent="#6ee7b7"
                />
                <ConfidenceBar
                  label="Bad"
                  value={emg.lstm.bad}
                  accent="#f87171"
                />
              </div>

              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: "#fafbff",
                  border: "1px solid var(--border)",
                }}
              >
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
                <ConfidenceBar
                  label="Proximity to failure"
                  value={emg.pointOfFailure.proximity}
                  accent={accent}
                />
                <div
                  style={{
                    marginTop: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      color: "var(--muted)",
                    }}
                  >
                    Detection
                  </span>
                  <strong style={{ fontSize: 12, color: "var(--text)" }}>
                    {emg.displayStatus === "point_of_failure" ? "Near failure" : "Not near failure"}
                  </strong>
                </div>
              </div>
            </>
          ) : (
            <p style={{ color: "var(--muted)", fontSize: 13 }}>
              No EMG analysis block in API payload. Attach{" "}
              <code style={{ color: accent }}>emg</code> from your pipeline.
            </p>
          )}
        </>
      )}
    </article>
  );
}
