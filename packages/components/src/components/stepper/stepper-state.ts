import type { WarStepperStep } from './stepper-model.js';

export interface WarStepperHeadlessOptions {
  steps: readonly WarStepperStep[];
  linear?: boolean;
  initialIndex?: number;
  onChange?: (index: number) => void;
  /** A step can only be left while its guard returns true. */
  guards?: Record<string, () => boolean | Promise<boolean>>;
}

export interface WarStepperHeadless {
  readonly index: number;
  readonly completed: ReadonlySet<string>;
  readonly errors: Readonly<Record<string, string>>;
  next(): Promise<boolean>;
  back(): boolean;
  goTo(target: number | string): Promise<boolean>;
  complete(id: string, done?: boolean): void;
  setError(id: string, message: string | null): void;
  subscribe(listener: () => void): () => void;
  getStepProps(id: string): Record<string, string | boolean | number>;
  getPanelProps(id: string): Record<string, string | boolean>;
}

/**
 * Stepper navigation, guards, completion, errors and linear rules without
 * markup, for teams that draw their own stepper.
 */
export function createStepperState(
  options: WarStepperHeadlessOptions,
): WarStepperHeadless {
  const ids = options.steps.map((step, i) => step.id ?? String(i));
  const listeners = new Set<() => void>();
  const completed = new Set<string>();
  const errors: Record<string, string> = {};
  let index = Math.min(Math.max(options.initialIndex ?? 0, 0), ids.length - 1);
  const notify = (): void => {
    for (const listener of [...listeners]) listener();
  };
  const reachable = (target: number): boolean => {
    if (target < 0 || target >= ids.length) return false;
    if (options.steps[target]?.disabled) return false;
    if (!options.linear || target <= index) return true;
    return ids
      .slice(index, target)
      .every(
        (id, i) => completed.has(id) || !!options.steps[index + i]?.optional,
      );
  };
  const resolve = (target: number | string): number =>
    typeof target === 'number' ? target : ids.indexOf(target);
  const state: WarStepperHeadless = {
    get index() {
      return index;
    },
    completed,
    errors,
    async goTo(target) {
      const to = resolve(target);
      if (to === index || !reachable(to)) return false;
      const leaving = ids[index]!;
      const guard = options.guards?.[leaving];
      if (to > index && guard && !(await guard())) {
        errors[leaving] ??= 'This step is not ready';
        notify();
        return false;
      }
      if (to > index) {
        completed.add(leaving);
        delete errors[leaving];
      }
      index = to;
      options.onChange?.(index);
      notify();
      return true;
    },
    next: () => state.goTo(index + 1),
    back: () => {
      if (index === 0) return false;
      index -= 1;
      options.onChange?.(index);
      notify();
      return true;
    },
    complete(id, done = true) {
      if (done) completed.add(id);
      else completed.delete(id);
      notify();
    },
    setError(id, message) {
      if (message === null) delete errors[id];
      else errors[id] = message;
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getStepProps(id) {
      const at = ids.indexOf(id);
      return {
        id: `step-${id}`,
        role: 'tab',
        'aria-selected': at === index,
        'aria-controls': `panel-${id}`,
        'aria-disabled': !reachable(at),
        'data-status': errors[id]
          ? 'error'
          : completed.has(id)
            ? 'completed'
            : at === index
              ? 'active'
              : 'pending',
        tabindex: at === index ? 0 : -1,
      };
    },
    getPanelProps(id) {
      return {
        id: `panel-${id}`,
        role: 'tabpanel',
        'aria-labelledby': `step-${id}`,
        hidden: ids.indexOf(id) !== index,
      };
    },
  };
  return state;
}
