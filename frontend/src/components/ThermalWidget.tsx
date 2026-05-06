import type { ModalitySnapshot } from "../types";
import { ThermalFailureChart } from "./ThermalFailureChart";

type Props = {
  data: ModalitySnapshot | null;
  error: string | null;
  loading: boolean;
};

const accent = "var(--accent-ir)";

export function ThermalWidget({ data, error, loading }: Props) {
  const th = data?.thermal;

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
            Thermal
          </h2>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>
          Time sequence toward point of failure (more heat = closer)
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
          {th ? (
            <>
              <div style={{ marginBottom: 12, fontSize: 13, color: "var(--text)" }}>
                Current heat exertion:{" "}
                <strong>{(th.heatmapFailureIndex * 100).toFixed(0)}%</strong>
              </div>

              <div style={{ marginBottom: 8 }}>
                <div
                  style={{
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--muted)",
                    marginBottom: 6,
                  }}
                >
                  Heat exertion over time
                </div>
                <ThermalFailureChart series={th.series} accent={accent} />
              </div>
            </>
          ) : (
            <p style={{ color: "var(--muted)", fontSize: 13 }}>
              No thermal block in payload. Attach{" "}
              <code style={{ color: accent }}>thermal</code> with{" "}
              <code style={{ color: accent }}>series</code> for the plot.
            </p>
          )}
        </>
      )}
    </article>
  );
}
