/** Pure helpers behind the spinner's state, control and lifecycle features. */

export interface WarSpinnerEscalationStep {
  /** Milliseconds after the spinner showed. */
  after: number;
  /** Message shown and announced politely once the step is reached. */
  message?: string;
}

export const DEFAULT_ESCALATION_STEPS: readonly WarSpinnerEscalationStep[] = [
  { after: 10000, message: 'Still working, thank you for your patience' },
  { after: 30000, message: 'This is taking longer than expected' },
];

/** Keeps valid steps (finite, non-negative threshold) sorted by threshold; the sort is stable. */
export function normalizeSteps(steps: unknown): WarSpinnerEscalationStep[] {
  if (!Array.isArray(steps)) return [];
  return steps
    .filter(
      (step): step is WarSpinnerEscalationStep =>
        typeof step === 'object' &&
        step !== null &&
        typeof (step as { after?: unknown }).after === 'number' &&
        Number.isFinite((step as { after: number }).after) &&
        (step as { after: number }).after >= 0,
    )
    .map((step, index) => ({ step, index }))
    .sort((a, b) => a.step.after - b.step.after || a.index - b.index)
    .map(({ step }) => step);
}

export type WarSpinnerStage = string | { name: string; label?: string };

export interface WarSpinnerResolvedStage {
  name: string;
  label: string;
}

/** Resolves stage definitions; empty and duplicate names are dropped. */
export function normalizeStages(stages: unknown): WarSpinnerResolvedStage[] {
  if (!Array.isArray(stages)) return [];
  const seen = new Set<string>();
  const result: WarSpinnerResolvedStage[] = [];
  for (const stage of stages as unknown[]) {
    const name =
      typeof stage === 'string'
        ? stage
        : typeof stage === 'object' &&
            stage !== null &&
            typeof (stage as { name?: unknown }).name === 'string'
          ? (stage as { name: string }).name
          : '';
    if (name === '' || seen.has(name)) continue;
    seen.add(name);
    const label =
      typeof stage === 'object' && stage !== null
        ? (stage as { label?: unknown }).label
        : undefined;
    result.push({
      name,
      label: typeof label === 'string' && label !== '' ? label : name,
    });
  }
  return result;
}

export function stageText(label: string, index: number, total: number): string {
  return `${label} (${index + 1} of ${total})`;
}

export interface WarSpinnerProgressSample {
  /** Milliseconds timestamp. */
  time: number;
  /** Progress fraction, 0 to 1. */
  fraction: number;
}

/** Returns the estimated milliseconds left, or `undefined` when unknown. */
export type WarSpinnerEtaEstimator = (
  samples: readonly WarSpinnerProgressSample[],
  now: number,
) => number | undefined;

const STALL_MS = 10000;
const SMOOTHING = 0.3;
export const MAX_SAMPLES = 30;

/** Smooths the recent progress rate with an exponential average, so spikes do not swing the estimate. */
export const defaultEtaEstimator: WarSpinnerEtaEstimator = (samples, now) => {
  const last = samples[samples.length - 1];
  if (!last) return undefined;
  if (last.fraction >= 1) return 0;
  let rate: number | undefined;
  for (let index = 1; index < samples.length; index += 1) {
    const from = samples[index - 1];
    const to = samples[index];
    if (!from || !to) continue;
    const elapsed = to.time - from.time;
    const gained = to.fraction - from.fraction;
    if (elapsed <= 0 || gained <= 0) continue;
    const instant = gained / elapsed;
    rate = rate === undefined ? instant : rate * (1 - SMOOTHING) + instant * SMOOTHING;
  }
  if (rate === undefined || rate <= 0 || now - last.time > STALL_MS)
    return undefined;
  return Math.max(0, Math.round((1 - last.fraction) / rate));
};

/** Appends a sample; a drop in progress starts a new history. */
export function pushSample(
  samples: readonly WarSpinnerProgressSample[],
  sample: WarSpinnerProgressSample,
): WarSpinnerProgressSample[] {
  const last = samples[samples.length - 1];
  if (last && last.fraction === sample.fraction) return [...samples];
  const base = last && sample.fraction < last.fraction ? [] : samples;
  return [...base, sample].slice(-MAX_SAMPLES);
}

/** Short duration text such as `45 s`, `2 min 5 s` or `1 h 3 min`. */
export function formatDuration(milliseconds: number): string {
  const total = Math.max(0, Math.round(milliseconds / 1000));
  if (total < 60) return `${total} s`;
  const minutes = Math.floor(total / 60);
  if (minutes < 60) {
    const seconds = total % 60;
    return seconds ? `${minutes} min ${seconds} s` : `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** Fills `{time}` and `{seconds}` in the template. */
export function formatEta(format: string, milliseconds: number): string {
  const ms = Math.max(0, milliseconds);
  return format
    .replace(/\{time\}/g, formatDuration(ms))
    .replace(/\{seconds\}/g, String(Math.round(ms / 1000)));
}

export type WarSpinnerTaskState = 'running' | 'done' | 'failed';

export interface WarSpinnerTask {
  name: string;
  state: WarSpinnerTaskState;
  startedAt: number;
  endedAt?: number;
  result?: unknown;
  /** True while running for longer than `slowAfter`. */
  slow: boolean;
}

export interface WarSpinnerTaskSummary {
  total: number;
  running: number;
  done: number;
  failed: string[];
  slow: string[];
  /** Finished share of all tasks, 0 to 1; 0 without tasks. */
  progress: number;
}

export function summarizeTasks(
  tasks: readonly WarSpinnerTask[],
): WarSpinnerTaskSummary {
  const running = tasks.filter((task) => task.state === 'running').length;
  return {
    total: tasks.length,
    running,
    done: tasks.filter((task) => task.state === 'done').length,
    failed: tasks.filter((task) => task.state === 'failed').map((t) => t.name),
    slow: tasks.filter((task) => task.slow).map((task) => task.name),
    progress: tasks.length === 0 ? 0 : (tasks.length - running) / tasks.length,
  };
}

export function taskSummaryText(summary: WarSpinnerTaskSummary): string {
  if (summary.total === 0) return '';
  const parts = [
    `${summary.total - summary.running} of ${summary.total} done`,
    `${summary.running} running`,
  ];
  if (summary.failed.length) parts.push(`failed: ${summary.failed.join(', ')}`);
  if (summary.slow.length) parts.push(`slow: ${summary.slow.join(', ')}`);
  return parts.join('; ');
}

export interface WarSpinnerPersisted {
  active: boolean;
  startedAt: number;
}

const memory = new Map<string, string>();
const PREFIX = 'warui:spinner:';

function storage(): Storage | undefined {
  try {
    return globalThis.sessionStorage;
  } catch {
    return undefined;
  }
}

/** Reads the state stored under a key; storage failures fall back to memory. */
export function readPersisted(key: string): WarSpinnerPersisted | undefined {
  let raw: string | null | undefined;
  try {
    raw = storage()?.getItem(PREFIX + key);
  } catch {
    raw = undefined;
  }
  raw ??= memory.get(PREFIX + key);
  if (!raw) return undefined;
  try {
    const data = JSON.parse(raw) as Partial<WarSpinnerPersisted>;
    if (typeof data.active !== 'boolean' || typeof data.startedAt !== 'number')
      return undefined;
    return { active: data.active, startedAt: data.startedAt };
  } catch {
    return undefined;
  }
}

export function writePersisted(key: string, state: WarSpinnerPersisted): void {
  const raw = JSON.stringify(state);
  try {
    const store = storage();
    if (store) {
      store.setItem(PREFIX + key, raw);
      return;
    }
  } catch {
    // Storage is unavailable or full: keep the state in memory.
  }
  memory.set(PREFIX + key, raw);
}

/** Removes the state stored under a key. */
export function clearPersisted(key: string): void {
  try {
    storage()?.removeItem(PREFIX + key);
  } catch {
    // Nothing to remove when storage is unavailable.
  }
  memory.delete(PREFIX + key);
}
