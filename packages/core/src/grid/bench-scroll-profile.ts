export type WarGridScrollPattern =
  'vertical' | 'horizontal' | 'diagonal' | 'jump';

/** Deterministic scroll script: positions per frame for a pattern. */
export function scrollScript(
  pattern: WarGridScrollPattern,
  frames: number,
  extent: { x: number; y: number },
): { x: number; y: number }[] {
  return Array.from({ length: frames }, (_, i) => {
    const t = frames <= 1 ? 1 : i / (frames - 1);
    if (pattern === 'vertical') return { x: 0, y: t * extent.y };
    if (pattern === 'horizontal') return { x: t * extent.x, y: 0 };
    if (pattern === 'diagonal') return { x: t * extent.x, y: t * extent.y };
    return i % 2 === 0 ? { x: 0, y: 0 } : { x: extent.x, y: extent.y };
  });
}

/** Frame-time statistics against a budget; long tasks are unavailable when not exposed. */
export function profileFrames(
  frameMs: readonly number[],
  budgetMs = 16.7,
  longTasksMs?: readonly number[],
) {
  const s = [...frameMs].sort((a, b) => a - b);
  const at = (p: number) =>
    s[Math.max(0, Math.ceil((p / 100) * s.length) - 1)] ?? NaN;
  return {
    p50: at(50),
    p95: at(95),
    overBudgetPercent: frameMs.length
      ? (frameMs.filter((f) => f > budgetMs).length / frameMs.length) * 100
      : 0,
    longTasks: longTasksMs
      ? longTasksMs.filter((t) => t > 50).length
      : ('unavailable' as const),
  };
}

/** Reduced-motion users must confirm before scripted scrolling starts. */
export function needsScrollConfirmation(
  prefersReducedMotion: boolean,
  confirmed: boolean,
): boolean {
  return prefersReducedMotion && !confirmed;
}
