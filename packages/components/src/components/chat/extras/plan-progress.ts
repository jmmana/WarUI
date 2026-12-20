/* ---------- Reasoning, plans, progress (CHAT-A07) ---------- */

export interface ChatPlanTask {
  id: string;
  label: string;
  state: 'todo' | 'doing' | 'done' | 'error';
  children?: ChatPlanTask[];
}


export function planProgress(tasks: readonly ChatPlanTask[]): {
  done: number;
  total: number;
} {
  let done = 0;
  let total = 0;
  const walk = (list: readonly ChatPlanTask[]) => {
    for (const t of list) {
      if (t.children?.length) walk(t.children);
      else {
        total += 1;
        if (t.state === 'done') done += 1;
      }
    }
  };
  walk(tasks);
  return { done, total };
}


/** Clamps a progress value to 0..1; non-finite values mean "indeterminate" (null). */
export function normalizeProgress(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 1)
    : null;
}


/** Compact one-line summary of a reasoning text: first sentence, trimmed. */
export function reasoningSummary(text: string, max = 80): string {
  const first = (text.trim().split(/(?<=[.!?])\s|\n/)[0] ?? '').replace(/[*_`#]/g, '');
  return first.length > max ? `${first.slice(0, max - 1)}…` : first;
}
