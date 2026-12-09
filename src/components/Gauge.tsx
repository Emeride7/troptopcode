import { PASS_PCT } from "../lib/readiness";

interface GaugeProps {
  /** Valeur en % (0-100) ou null s'il n'y a pas encore de mesure. */
  value: number | null;
  size?: number;
  /** Texte sous la valeur. */
  caption?: string;
}

/** Demi-cadran de compteur : l'aiguille indique la moyenne aux examens blancs, le repère jaune le seuil de réussite. */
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
  const [tx1, ty1] = point(PASS_PCT, r - 12);
  const [tx2, ty2] = point(PASS_PCT, r + 10);
  const done = value !== null && value >= PASS_PCT;

  return (
    <figure className="m-0 text-center" aria-label={value === null ? "Aucun examen blanc passé" : `Moyenne aux examens blancs : ${value} %`}>
      <svg viewBox="0 0 200 116" width={size} height={(size * 116) / 200} role="img" aria-hidden="true">
        <path d={arc(0, 100)} fill="none" strokeWidth={14} strokeLinecap="round" className="stroke-slate-200 dark:stroke-slate-800" />
        {value !== null && shown > 0 && (
          <path
            d={arc(0, shown)}
            fill="none"
            strokeWidth={14}
            strokeLinecap="round"
            className={done ? "stroke-emerald-600 dark:stroke-emerald-500" : "stroke-slate-500 dark:stroke-slate-400"}
          />
        )}
        <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="var(--color-sign)" strokeWidth={4} strokeLinecap="round" />
        {value !== null && (
          <line x1={cx} y1={cy} x2={nx} y2={ny} strokeWidth={4} strokeLinecap="round" className="stroke-slate-900 dark:stroke-white" />
        )}
        <circle cx={cx} cy={cy} r={7} className="fill-slate-900 dark:fill-white" />
      </svg>
      <figcaption className="-mt-1">
        <span className="font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
          {value === null ? "—" : `${value} %`}
        </span>
        {caption && <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{caption}</span>}
      </figcaption>
    </figure>
  );
}
