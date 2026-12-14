export interface ProgressHandle {
  readonly id: number;
  update(value: number): void;
  done(): void;
  cancel(): void;
}

export interface ProgressState {
  readonly active: boolean;
  /** 0..1 over all determinate tasks, or null when every active task is indeterminate. */
  readonly value: number | null;
  readonly label: string;
  readonly count: number;
}

export interface GridProgress {
  start(task: { label: string; total?: number }): ProgressHandle;
  readonly state: () => ProgressState;
  /** Advances the clock for the minimum-duration rule. */
  tick(ms: number): void;
  /** Whether the bar is shown. Very fast tasks do not flicker it. */
  readonly bar: () => boolean;
}

export interface GridProgressOptions {
  /** A task must run this long before the bar appears. Default 150 ms. */
  readonly minDuration?: number;
  /** Development warning for a task that never finishes. */
  readonly stuckAfter?: number;
  readonly onProgressChange?: (state: ProgressState) => void;
  readonly onWarn?: (message: string) => void;
}

export function createGridProgress(
  options: GridProgressOptions = {},
): GridProgress {
  const min = options.minDuration ?? 150;
  let seq = 0;
  let clock = 0;
  const tasks = new Map<
    number,
    {
      label: string;
      total: number | undefined;
      value: number;
      startedAt: number;
      warned: boolean;
    }
  >();
  const state = (): ProgressState => {
    const list = [...tasks.values()];
    const determinate = list.filter((t) => t.total);
    const total = determinate.reduce((n, t) => n + (t.total ?? 0), 0);
    const value = determinate.reduce(
      (n, t) => n + Math.min(t.value, t.total ?? 0),
      0,
    );
    return {
      active: list.length > 0,
      value: total ? value / total : null,
      label: list.at(-1)?.label ?? '',
      count: list.length,
    };
  };
  const emit = () => options.onProgressChange?.(state());
  return {
    state,
    bar: () => [...tasks.values()].some((t) => clock - t.startedAt >= min),
    start(task) {
      const id = ++seq;
      tasks.set(id, {
        label: task.label,
        total: task.total,
        value: 0,
        startedAt: clock,
        warned: false,
      });
      emit();
      const finish = () => {
        tasks.delete(id);
        emit();
      };
      return {
        id,
        update(v) {
          const t = tasks.get(id);
          if (t) {
            t.value = v;
            emit();
          }
        },
        done: finish,
        cancel: finish,
      };
    },
    tick(ms) {
      clock += ms;
      for (const t of tasks.values())
        if (
          options.stuckAfter &&
          !t.warned &&
          clock - t.startedAt > options.stuckAfter
        ) {
          t.warned = true;
          options.onWarn?.(
            `Progress task "${t.label}" has not finished after ${options.stuckAfter} ms.`,
          );
        }
    },
  };
}
