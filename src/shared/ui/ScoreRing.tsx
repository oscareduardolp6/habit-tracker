/** Anillo de avance (0–1). */
export function ScoreRing({ value, color }: { value: number; color: string }) {
  const length = 2 * Math.PI * 9;
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label={`Puntuación ${Math.round(value * 100)} %`} className="shrink-0">
      <circle cx="12" cy="12" r="9" fill="none" stroke="var(--border)" strokeWidth="4" />
      <circle cx="12" cy="12" r="9" fill="none" stroke={color} strokeWidth="4" strokeDasharray={`${value * length} ${length}`} transform="rotate(-90 12 12)" />
    </svg>
  );
}
