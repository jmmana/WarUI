/** The part of a progress bar that data sources drive. */
export interface ProgressTarget {
  value: number;
  min: number;
  max: number;
  indeterminate: boolean;
  buffer: number | null;
  complete(): void;
  fail(message?: string): void;
}

type Stop = () => void;

/** Follows `progress`, `load`, `error` and `abort` events (XHR upload, readers). */
export function trackProgressEvents(
  bar: ProgressTarget,
  source: EventTarget,
): Stop {
  const on = (event: Event) => {
    if (event.type === 'load') return bar.complete();
    if (event.type === 'error' || event.type === 'abort') return bar.fail();
    const { lengthComputable, loaded, total } = event as ProgressEvent;
    bar.indeterminate = !lengthComputable || total <= 0;
    if (bar.indeterminate) return;
    bar.min = 0;
    bar.max = total;
    bar.value = loaded;
  };
  const types = ['progress', 'load', 'error', 'abort'];
  for (const type of types) source.addEventListener(type, on);
  return () => {
    for (const type of types) source.removeEventListener(type, on);
  };
}

/** Indeterminate while pending; the task may report values through `report`. */
export async function bindProgressTask<T>(
  bar: ProgressTarget,
  task: Promise<T> | ((report: (value: number) => void) => Promise<T>),
): Promise<T> {
  bar.indeterminate = true;
  try {
    const result = await (typeof task === 'function'
      ? task((value) => {
          bar.indeterminate = false;
          bar.value = value;
        })
      : task);
    bar.indeterminate = false;
    bar.complete();
    return result;
  } catch (error) {
    bar.indeterminate = false;
    bar.fail(error instanceof Error ? error.message : undefined);
    throw error;
  }
}

/** Polls until the bar reaches max; a failed read fails the bar. */
export function pollProgress(
  bar: ProgressTarget,
  read: () => Promise<number> | number,
  interval = 1000,
): Stop {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  const tick = async () => {
    try {
      const value = await read();
      if (stopped) return;
      bar.value = value;
      if (value >= bar.max) return bar.complete();
      timer = setTimeout(() => void tick(), interval);
    } catch {
      if (!stopped) bar.fail();
    }
  };
  void tick();
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}

/** Reads numbers from an `EventSource`-like stream of messages. */
export function streamProgress(
  bar: ProgressTarget,
  source: EventTarget & { close?(): void },
): Stop {
  const message = (event: Event) => {
    const value = Number((event as MessageEvent).data);
    if (!Number.isFinite(value)) return;
    bar.value = value;
    if (value >= bar.max) {
      bar.complete();
      stop();
    }
  };
  const error = () => bar.fail();
  const stop = () => {
    source.removeEventListener('message', message);
    source.removeEventListener('error', error);
    source.close?.();
  };
  source.addEventListener('message', message);
  source.addEventListener('error', error);
  return stop;
}

/** Mirrors playback position and buffered range of an audio or video element. */
export function trackMediaProgress(
  bar: ProgressTarget & EventTarget,
  media: HTMLMediaElement,
): Stop {
  const sync = () => {
    bar.indeterminate = !Number.isFinite(media.duration);
    if (bar.indeterminate) return;
    bar.max = media.duration;
    bar.value = media.currentTime;
    const ranges = media.buffered;
    bar.buffer = ranges?.length ? ranges.end(ranges.length - 1) : null;
  };
  const seek = (event: Event) => {
    media.currentTime = (event as CustomEvent<{ value: number }>).detail.value;
  };
  const types = ['timeupdate', 'progress', 'durationchange'];
  for (const type of types) media.addEventListener(type, sync);
  bar.addEventListener('war-seek', seek);
  sync();
  return () => {
    for (const type of types) media.removeEventListener(type, sync);
    bar.removeEventListener('war-seek', seek);
  };
}

/** Totals a file queue by bytes and reports how many files remain. */
export function progressQueue(
  files: readonly { name: string; size: number; loaded: number }[],
): {
  value: number;
  remaining: number;
  parts: { value: number; label: string }[];
} {
  const total = files.reduce((sum, file) => sum + Math.max(0, file.size), 0);
  const share = (file: { size: number; loaded: number }) =>
    total ? (Math.min(Math.max(0, file.loaded), file.size) / total) * 100 : 0;
  return {
    value: files.reduce((sum, file) => sum + share(file), 0),
    remaining: files.filter((file) => file.loaded < file.size).length,
    parts: files.map((file) => ({ value: share(file), label: file.name })),
  };
}

/** Starts each step only after the previous bar completed; stops on failure. */
export async function sequenceProgress(
  steps: readonly (readonly [ProgressTarget, () => Promise<unknown>])[],
): Promise<void> {
  for (const [bar, run] of steps) await bindProgressTask(bar, run());
}
