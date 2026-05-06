import type { ThermalAnalysis } from "../types";

type Props = {
  series: ThermalAnalysis["series"];
  accent: string;
  height?: number;
};

export function ThermalFailureChart({ series, accent, height = 100 }: Props) {
  if (series.length < 2) {
    return (
      <div
        style={{
          height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--muted)",
          fontSize: 12,
          borderRadius: 10,
          background: "rgba(255,255,255,0.03)",
          border: "1px solid var(--border)",
        }}
      >
        Collecting thermal frames...
      </div>
    );
  }

  const values = series.map((p) => p.value);
  const minV = Math.min(...values, 0);
  const maxV = Math.max(...values, 1);
  const pad = 8;
  const W = 320;
  const H = height;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  const xOf = (i: number) => pad + (i / (series.length - 1)) * innerW;
  const yOf = (v: number) => {
    const n = (v - minV) / (maxV - minV || 1);
    return pad + innerH * (1 - n);
  };

  const pathD = series
    .map((p, i) => {
      const x = xOf(i);
      const y = yOf(p.value);
      return `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");

  const last = series[series.length - 1];
  return (
    <div style={{ width: "100%", maxWidth: "100%" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        preserveAspectRatio="none"
        style={{ display: "block", borderRadius: 10 }}
        aria-label="Heatmap failure index over time"
      >
        <rect
          x={pad}
          y={pad}
          width={innerW}
          height={innerH}
          rx={6}
          fill="#f3f6fb"
        />
        {[0.25, 0.5, 0.75].map((g) => (
          <line
            key={g}
            x1={pad}
            x2={W - pad}
            y1={pad + innerH * (1 - g)}
            y2={pad + innerH * (1 - g)}
            stroke="#e2e8f0"
            strokeDasharray="4 4"
          />
        ))}
        <path
          d={pathD}
          fill="none"
          stroke={accent}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={xOf(series.length - 1)}
          cy={yOf(last.value)}
          r={4}
          fill={accent}
          stroke="#ffffff"
          strokeWidth={2}
        />
      </svg>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 6,
          fontSize: 10,
          color: "var(--muted)",
          fontFamily: '"JetBrains Mono", monospace',
        }}
      >
        <span>t = 0</span>
        <span>
          dt {(last.t - series[0].t).toFixed(1)}s · n = {series.length} samples
        </span>
      </div>
    </div>
  );
}
