export type WarToastTaskPriority =
  'user-blocking' | 'user-visible' | 'background';

interface SchedulerLike {
  postTask?: (
    task: () => void,
    options?: { priority?: WarToastTaskPriority },
  ) => Promise<unknown>;
  yield?: () => Promise<void>;
}

/** Runs `task` soon without blocking input: scheduler.postTask, else a frame, else a timeout. */
export function scheduleToastTask(
  task: () => void,
  priority: WarToastTaskPriority = 'user-visible',
): Promise<void> {
  return new Promise((resolve, reject) => {
    const run = () => {
      try {
        task();
        resolve();
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    };
    const scheduler = (globalThis as unknown as { scheduler?: SchedulerLike })
      .scheduler;
    if (scheduler?.postTask) {
      void scheduler
        .postTask(run, { priority })
        .catch((error: unknown) =>
          reject(error instanceof Error ? error : new Error(String(error))),
        );
    } else if (
      priority !== 'background' &&
      typeof requestAnimationFrame === 'function'
    ) {
      requestAnimationFrame(run);
    } else setTimeout(run, 0);
  });
}

/** Gives the main thread back so pending input can run. */
export function yieldToMain(): Promise<void> {
  const scheduler = (globalThis as unknown as { scheduler?: SchedulerLike })
    .scheduler;
  if (scheduler?.yield) return scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export interface WarToastChunkOptions {
  /** Milliseconds of work before yielding (default 8, half a frame). */
  budgetMs?: number;
  now?: () => number;
}

/**
 * Processes `items` in chunks that never hold the thread longer than the
 * budget. Returns how many times it yielded.
 */
export async function runInChunks<T>(
  items: readonly T[],
  work: (item: T) => void,
  options: WarToastChunkOptions = {},
): Promise<number> {
  const budget = options.budgetMs ?? 8;
  const now = options.now ?? (() => performance.now());
  let yields = 0;
  let sliceStart = now();
  for (const item of items) {
    work(item);
    if (now() - sliceStart >= budget) {
      yields += 1;
      await yieldToMain();
      sliceStart = now();
    }
  }
  return yields;
}
