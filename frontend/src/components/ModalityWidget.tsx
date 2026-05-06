import type { ModalitySnapshot } from "../types";
import { formatLabel } from "../labelDisplay";
import { ConfidenceBar } from "./ConfidenceBar";

type Props = {
  title: string;
  subtitle: string;
  accent: string;
  data: ModalitySnapshot | null;
  error: string | null;
  loading: boolean;
};

function scoreEntries(scores: ModalitySnapshot["scores"]) {
  return Object.entries(scores)
    .filter(([, v]) => typeof v === "number")
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .slice(0, 5);
}

export function ModalityWidget({
  title,
  subtitle,
  accent,
  data,
  error,
  loading,
}: Props) {
  return (
    <article
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        padding: "1.25rem 1.35rem",
        minHeight: 280,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header style={{ marginBottom: "0.85rem" }}>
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
            {title}
          </h2>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>
          {subtitle}
        </p>
      </header>

      {loading && (
        <p style={{ color: "var(--muted)", margin: "auto 0", fontSize: 14 }}>
          Loading...
        </p>
      )}
      {error && !loading && (
        <p style={{ color: "#f87171", margin: "auto 0", fontSize: 13 }}>{error}</p>
      )}
      {!loading && !error && data && (
        <>
          <div
            style={{
              padding: "12px 14px",
              borderRadius: 10,
              background: "#fafbff",
              border: "1px solid var(--border)",
              marginBottom: 12,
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
              Classification
            </div>
            <div
              style={{
                fontSize: "1.35rem",
                fontWeight: 700,
                lineHeight: 1.2,
                color: accent,
              }}
            >
              {formatLabel(data.label)}
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 12,
                color: "var(--muted)",
                fontFamily: '"JetBrains Mono", monospace',
              }}
            >
              Confidence {(data.confidence * 100).toFixed(1)}% ·{" "}
              {new Date(data.timestamp).toLocaleTimeString()}
            </div>
            {data.frameId && (
              <div
                style={{
                  marginTop: 6,
                  fontSize: 11,
                  color: "var(--muted)",
                  fontFamily: '"JetBrains Mono", monospace',
                }}
              >
                Frame {data.frameId}
              </div>
            )}
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--muted)",
                marginBottom: 2,
              }}
            >
              Class probabilities
            </div>
            {scoreEntries(data.scores).map(([k, v]) => (
              <ConfidenceBar
                key={k}
                label={formatLabel(k as ModalitySnapshot["label"])}
                value={v as number}
                accent={accent}
              />
            ))}
          </div>
          {data.notes && (
            <p
              style={{
                margin: "12px 0 0",
                fontSize: 12,
                color: "var(--muted)",
                lineHeight: 1.45,
              }}
            >
              {data.notes}
            </p>
          )}
        </>
      )}
    </article>
  );
}
