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

/** The mutable state shared by the headless stepper functions. */
interface StepperContext {
  options: WarStepperHeadlessOptions;
  ids: string[];
  listeners: Set<() => void>;
  completed: Set<string>;
  errors: Record<string, string>;
  index: number;
}

/** Calls every subscribed listener. */
function notifyListeners(ctx: StepperContext): void {
  for (const listener of [...ctx.listeners]) listener();
}

/** Tells whether a step can be reached under the linear and disabled rules. */
function isReachable(ctx: StepperContext, target: number): boolean {
  const { options, ids, completed } = ctx;
  if (target < 0 || target >= ids.length) return false;
  if (options.steps[target]?.disabled) return false;
  if (!options.linear || target <= ctx.index) return true;
  return ids
    .slice(ctx.index, target)
    .every(
      (id, i) => completed.has(id) || !!options.steps[ctx.index + i]?.optional,
    );
}

/** Moves to a step unless it is unreachable or the guard of the current step refuses. */
async function moveToStep(
  ctx: StepperContext,
  target: number | string,
): Promise<boolean> {
  const { options, ids, completed, errors } = ctx;
  const to = typeof target === 'number' ? target : ids.indexOf(target);
  if (to === ctx.index || !isReachable(ctx, to)) return false;
  const leaving = ids[ctx.index]!;
  const guard = options.guards?.[leaving];
  if (to > ctx.index && guard && !(await guard())) {
    errors[leaving] ??= 'This step is not ready';
    notifyListeners(ctx);
    return false;
  }
  if (to > ctx.index) {
    completed.add(leaving);
    delete errors[leaving];
  }
  ctx.index = to;
  options.onChange?.(ctx.index);
  notifyListeners(ctx);
  return true;
}

/** Moves to the previous step. */
function moveBack(ctx: StepperContext): boolean {
  if (ctx.index === 0) return false;
  ctx.index -= 1;
  ctx.options.onChange?.(ctx.index);
  notifyListeners(ctx);
  return true;
}

/** Builds the attributes of the header of one step. */
function getHeaderProps(
  ctx: StepperContext,
  id: string,
): Record<string, string | boolean | number> {
  const at = ctx.ids.indexOf(id);
  return {
    id: `step-${id}`,
    role: 'tab',
    'aria-selected': at === ctx.index,
    'aria-controls': `panel-${id}`,
    'aria-disabled': !isReachable(ctx, at),
    'data-status': ctx.errors[id]
      ? 'error'
      : ctx.completed.has(id)
        ? 'completed'
        : at === ctx.index
          ? 'active'
          : 'pending',
    tabindex: at === ctx.index ? 0 : -1,
  };
}

/**
 * Stepper navigation, guards, completion, errors and linear rules without
 * markup, for teams that draw their own stepper.
 */
export function createStepperState(
  options: WarStepperHeadlessOptions,
): WarStepperHeadless {
  const ids = options.steps.map((step, i) => step.id ?? String(i));
  const ctx: StepperContext = {
    options,
    ids,
    listeners: new Set<() => void>(),
    completed: new Set<string>(),
    errors: {},
    index: Math.min(Math.max(options.initialIndex ?? 0, 0), ids.length - 1),
  };
  const state: WarStepperHeadless = {
    get index() {
      return ctx.index;
    },
    completed: ctx.completed,
    errors: ctx.errors,
    goTo: (target) => moveToStep(ctx, target),
    next: () => state.goTo(ctx.index + 1),
    back: () => moveBack(ctx),
    complete(id, done = true) {
      if (done) ctx.completed.add(id);
      else ctx.completed.delete(id);
      notifyListeners(ctx);
    },
    setError(id, message) {
      if (message === null) delete ctx.errors[id];
      else ctx.errors[id] = message;
      notifyListeners(ctx);
    },
    subscribe(listener) {
      ctx.listeners.add(listener);
      return () => {
        ctx.listeners.delete(listener);
      };
    },
    getStepProps: (id) => getHeaderProps(ctx, id),
    getPanelProps(id) {
      return {
        id: `panel-${id}`,
        role: 'tabpanel',
        'aria-labelledby': `step-${id}`,
        hidden: ids.indexOf(id) !== ctx.index,
      };
    },
  };
  return state;
}
