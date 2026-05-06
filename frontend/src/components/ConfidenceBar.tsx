type Props = {
  label: string;
  value: number;
  accent: string;
  max?: number;
};

export function ConfidenceBar({ label, value, accent, max = 1 }: Props) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div style={{ marginTop: 6 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 11,
          color: "var(--muted)",
          marginBottom: 4,
          fontFamily: '"JetBrains Mono", monospace',
        }}
      >
        <span>{label}</span>
        <span>{((value / max) * 100).toFixed(0)}%</span>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 4,
          background: "#edf1f7",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            borderRadius: 4,
            background: accent,
            transition: "width 0.35s ease",
          }}
        />
      </div>
    </div>
  );
}
