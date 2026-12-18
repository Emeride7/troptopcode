import { PASS_PCT } from "../lib/readiness";

interface GaugeProps {
  /** Valeur en % (0-100) ou null s'il n'y a pas encore de mesure. */
  value: number | null;
  size?: number;
  /** Texte sous la valeur. */
  caption?: string;
}

const RED_UNTIL = 50;

/** Demi-cadran : zones rouge (à travailler), jaune (presque) et verte (réussite). L'aiguille indique la moyenne aux examens blancs. */
export function Gauge({ value, size = 220, caption }: GaugeProps) {
  const r = 80;
  const cx = 100;
  const cy = 100;
  const point = (pct: number, radius = r) => {
    const a = Math.PI * (1 - pct / 100);
    return [cx + radius * Math.cos(a), cy - radius * Math.sin(a)] as const;
  };
  const arc = (from: number, to: number) => {
    const [x1, y1] = point(from);
    const [x2, y2] = point(to);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  const shown = value === null ? 0 : Math.max(0, Math.min(100, value));
  const [nx, ny] = point(shown, 62);
  const zone = value === null ? "none" : shown >= PASS_PCT ? "green" : shown >= RED_UNTIL ? "yellow" : "red";
  const zoneText = { none: "", green: "Zone réussite", yellow: "Presque", red: "À travailler" }[zone];
  const zoneColor = {
    none: "",
    green: "text-emerald-700 dark:text-emerald-400",
    yellow: "text-amber-700 dark:text-amber-400",
    red: "text-red-600 dark:text-red-400",
  }[zone];

  return (
    <figure className="m-0 text-center" aria-label={value === null ? "Aucun examen blanc passé" : `Moyenne aux examens blancs : ${value} %`}>
      <svg viewBox="0 0 200 116" width={size} height={(size * 116) / 200} role="img" aria-hidden="true">
        {/* zones (butée plate pour des jonctions nettes) */}
        <path d={arc(0, RED_UNTIL - 0.6)} fill="none" strokeWidth={14} stroke="#e8112d" opacity={value === null || zone === "red" ? 1 : 0.35} />
        <path d={arc(RED_UNTIL + 0.6, PASS_PCT - 0.6)} fill="none" strokeWidth={14} stroke="#fcd116" opacity={value === null || zone === "yellow" ? 1 : 0.4} />
        <path d={arc(PASS_PCT + 0.6, 100)} fill="none" strokeWidth={14} stroke="#008751" opacity={value === null || zone === "green" ? 1 : 0.35} />
        {value !== null && (
          <line x1={cx} y1={cy} x2={nx} y2={ny} strokeWidth={4} strokeLinecap="round" className="stroke-slate-900 dark:stroke-white" />
        )}
        <circle cx={cx} cy={cy} r={7} className="fill-slate-900 dark:fill-white" />
      </svg>
      <figcaption className="-mt-1">
        <span className="font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
          {value === null ? "—" : `${value} %`}
        </span>
        {zoneText && <span className={`mt-0.5 block text-sm font-semibold ${zoneColor}`}>{zoneText}</span>}
        {caption && <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{caption}</span>}
      </figcaption>
    </figure>
  );
}
