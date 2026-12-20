import type { StepPart, WarChatStepsSummary } from './chat-types.js';

/** Counts steps per status and the total duration (CHAT-A07-F05). */
export function summarizeSteps(
  steps: readonly StepPart[],
): WarChatStepsSummary {
  const out: WarChatStepsSummary = {
    total: steps.length,
    running: 0,
    done: 0,
    warning: 0,
    error: 0,
    durationMs: 0,
  };
  let start = Infinity;
  let end = 0;
  for (const s of steps) {
    out[s.status]++;
    if (s.startedAt !== undefined) start = Math.min(start, s.startedAt);
    if (s.endedAt !== undefined) end = Math.max(end, s.endedAt);
  }
  if (Number.isFinite(start) && end >= start) out.durationMs = end - start;
  return out;
}
