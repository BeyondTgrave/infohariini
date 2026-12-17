import { hexToRgba } from "@/lib/utils";

/** Gauge setengah lingkaran 0–100 dalam SVG (server component, tanpa JS client). */
export function TrafficGauge({
  value,
  color,
  className,
}: {
  value: number;
  color: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = 88;
  const cx = 120;
  const cy = 112;

  const point = (t: number): [number, number] => {
    const angle = Math.PI * (1 - t);
    return [cx + r * Math.cos(angle), cy - r * Math.sin(angle)];
  };

  const [sx, sy] = point(0);
  const [fx, fy] = point(1);
  const [ex, ey] = point(Math.max(clamped, 0.8) / 100);
  const fullArc = `M ${sx} ${sy} A ${r} ${r} 0 0 1 ${fx} ${fy}`;
  const valueArc = `M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`;

  return (
    <svg
      viewBox="0 0 240 136"
      className={className}
      style={{ width: "100%", maxWidth: 300 }}
      role="img"
      aria-label={`Indeks kepadatan ${Math.round(clamped)} dari 100`}
    >
      <path
        d={fullArc}
        fill="none"
        stroke="rgba(148,163,184,0.16)"
        strokeWidth={14}
        strokeLinecap="round"
      />
      <path
        d={valueArc}
        fill="none"
        stroke={color}
        strokeWidth={14}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 10px ${hexToRgba(color, 0.45)})` }}
      />
      {[0, 25, 50, 75, 100].map((tick) => {
        const [tx, ty] = point(tick / 100);
        return (
          <circle
            key={tick}
            cx={tx}
            cy={ty}
            r={2}
            fill="rgba(148,163,184,0.55)"
          />
        );
      })}
      <text
        x={cx}
        y={94}
        textAnchor="middle"
        style={{
          fontSize: 46,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          fill: "#f8fafc",
        }}
      >
        {Math.round(clamped)}
      </text>
      <text
        x={cx}
        y={114}
        textAnchor="middle"
        style={{ fontSize: 11, fontWeight: 600, fill: "#93a6c4" }}
      >
        dari 100
      </text>
      <text
        x={24}
        y={132}
        textAnchor="middle"
        style={{ fontSize: 10, fill: "#7f93b3" }}
      >
        0
      </text>
      <text
        x={216}
        y={132}
        textAnchor="middle"
        style={{ fontSize: 10, fill: "#7f93b3" }}
      >
        100
      </text>
    </svg>
  );
}
