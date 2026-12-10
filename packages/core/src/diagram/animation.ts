/**
 * Animation engine of WarDiagram (A22): easing presets, per-category
 * configuration, an interruptible tween controller with an injectable clock,
 * choreographed sequences and adaptive degradation. No DOM access.
 */

export type DiagramEasingPreset =
  | 'linear'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'standard'
  | 'emphasized';

export type DiagramMotionCategory =
  | 'layout'
  | 'expand'
  | 'hover'
  | 'highlight'
  | 'viewport'
  | 'flow';

export const DIAGRAM_MOTION_CATEGORIES: readonly DiagramMotionCategory[] = [
  'layout',
  'expand',
  'hover',
  'highlight',
  'viewport',
  'flow',
];

export type DiagramBezier = readonly [number, number, number, number];

export const DIAGRAM_EASING_PRESETS: Readonly<Record<DiagramEasingPreset, DiagramBezier>> = {
  linear: [0, 0, 1, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
  standard: [0.2, 0, 0, 1],
  emphasized: [0.3, 0, 0, 1],
};

export type DiagramEasingFn = (t: number) => number;

/** A preset name (see DiagramEasingPreset), `'inherit'`, or a bezier / steps object. */
export type DiagramEasingSpec =
  | string
  | { bezier: DiagramBezier }
  | { steps: number };

/** A CSS-style cubic-bezier easing. Control x values are clamped to [0, 1]. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): DiagramEasingFn {
  const cx1 = Math.min(1, Math.max(0, x1));
  const cx2 = Math.min(1, Math.max(0, x2));
  if (cx1 === y1 && cx2 === y2) return (t) => clamp01(t);
  const bx = (s: number) => 3 * cx1 * s * (1 - s) ** 2 + 3 * cx2 * s * s * (1 - s) + s ** 3;
  const by = (s: number) => 3 * y1 * s * (1 - s) ** 2 + 3 * y2 * s * s * (1 - s) + s ** 3;
  return (t) => {
    const x = clamp01(t);
    if (x === 0 || x === 1) return x;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 28; i += 1) {
      const mid = (lo + hi) / 2;
      if (bx(mid) < x) lo = mid;
      else hi = mid;
    }
    return by((lo + hi) / 2);
  };
}

/** A stepped easing with `count` jumps. */
export function steps(count: number): DiagramEasingFn {
  const n = Math.max(1, Math.floor(count) || 1);
  return (t) => Math.min(1, Math.floor(clamp01(t) * n) / n + (t >= 1 ? 1 / n : 0));
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** True when the bezier had x values outside [0, 1] (they are clamped). */
export function bezierNeedsClamp(b: DiagramBezier): boolean {
  return b[0] < 0 || b[0] > 1 || b[2] < 0 || b[2] > 1;
}

const warned = new Set<string>();

/** Resolves an easing spec; unknown names fall back to `standard` with one dev warning. */
export function resolveEasing(
  spec: DiagramEasingSpec | undefined,
  warn: (message: string) => void = (m) => console.warn(m),
): { name: string; fn: DiagramEasingFn } {
  if (spec === undefined) spec = 'standard';
  if (typeof spec === 'string') {
    if (spec in DIAGRAM_EASING_PRESETS) {
      const b = DIAGRAM_EASING_PRESETS[spec as DiagramEasingPreset];
      return { name: spec, fn: cubicBezier(...b) };
    }
    if (!warned.has(spec)) {
      warned.add(spec);
      warn(`war-diagram: unknown easing "${spec}", using standard.`);
    }
    return { name: 'standard', fn: cubicBezier(...DIAGRAM_EASING_PRESETS.standard) };
  }
  if ('steps' in spec) return { name: `steps(${spec.steps})`, fn: steps(spec.steps) };
  const b = spec.bezier;
  if (bezierNeedsClamp(b)) warn('war-diagram: bezier x values were clamped to [0, 1].');
  return { name: `cubic-bezier(${b.join(',')})`, fn: cubicBezier(...b) };
}

/** CSS timing-function text for a spec, used for the `--war-diagram-motion-easing` token. */
export function easingToCss(spec: DiagramEasingSpec | undefined): string {
  if (typeof spec === 'string' && spec in DIAGRAM_EASING_PRESETS)
    return `cubic-bezier(${DIAGRAM_EASING_PRESETS[spec as DiagramEasingPreset].join(', ')})`;
  if (spec && typeof spec === 'object' && 'bezier' in spec)
    return `cubic-bezier(${spec.bezier.map((v, i) => (i % 2 === 0 ? clamp01(v) : v)).join(', ')})`;
  if (spec && typeof spec === 'object' && 'steps' in spec) return `steps(${Math.max(1, Math.floor(spec.steps) || 1)})`;
  return `cubic-bezier(${DIAGRAM_EASING_PRESETS.standard.join(', ')})`;
}

export interface DiagramCategoryAnimation {
  /** `'inherit'` (or leaving the field out) uses the global value. */
  duration?: number | 'inherit';
  easing?: DiagramEasingSpec;
}

export interface DiagramAnimationConfig {
  enabled?: boolean;
  /** Milliseconds. Negative or non-numeric values fall back to the default. */
  duration?: number;
  easing?: DiagramEasingSpec;
  /** When true (default), prefers-reduced-motion switches animation off. */
  respectReducedMotion?: boolean;
  categories?: Partial<Record<DiagramMotionCategory, DiagramCategoryAnimation>>;
}

export interface DiagramResolvedAnimation {
  enabled: boolean;
  duration: number;
  easing: string;
  ease: DiagramEasingFn;
  category: DiagramMotionCategory | undefined;
}

export const DEFAULT_ANIMATION_DURATION = 300;

export function sanitizeDuration(value: unknown, fallback = DEFAULT_ANIMATION_DURATION): number {
  const n = typeof value === 'number' ? value : Number.NaN;
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

/** The effective enabled flag: the global switch AND NOT a honoured reduced-motion preference. */
export function isAnimationEffective(config: DiagramAnimationConfig, reducedMotion: boolean): boolean {
  if (config.enabled === false) return false;
  if (reducedMotion && config.respectReducedMotion !== false) return false;
  return true;
}

/** Resolves global values plus an optional category override. Categories never inherit from each other. */
export function resolveAnimation(
  config: DiagramAnimationConfig,
  category?: DiagramMotionCategory,
  reducedMotion = false,
): DiagramResolvedAnimation {
  const override = category ? config.categories?.[category] : undefined;
  const globalDuration = sanitizeDuration(config.duration);
  const duration =
    override?.duration === undefined || override.duration === 'inherit'
      ? globalDuration
      : sanitizeDuration(override.duration, globalDuration);
  const spec =
    override?.easing === undefined || override.easing === 'inherit' ? config.easing : override.easing;
  const { name, fn } = resolveEasing(spec);
  const enabled = isAnimationEffective(config, reducedMotion) && duration > 0;
  return { enabled, duration: enabled ? duration : 0, easing: name, ease: fn, category };
}

export interface DiagramAnimationClock {
  now(): number;
  /** Schedules one frame callback and returns a cancel function. */
  frame(callback: (time: number) => void): () => void;
}

/** A manual clock for tests and deterministic screenshots. */
export class ManualAnimationClock implements DiagramAnimationClock {
  private time = 0;
  private queue: Array<{ id: number; cb: (time: number) => void }> = [];
  private nextId = 1;
  now(): number {
    return this.time;
  }
  frame(callback: (time: number) => void): () => void {
    const id = this.nextId++;
    this.queue.push({ id, cb: callback });
    return () => {
      this.queue = this.queue.filter((q) => q.id !== id);
    };
  }
  /** Advances time by `ms` and runs the frame callbacks queued before this call. */
  advance(ms: number): void {
    this.time += ms;
    const run = this.queue;
    this.queue = [];
    for (const q of run) q.cb(this.time);
  }
}

export type DiagramTweenValues = Record<string, number>;

export interface DiagramTweenRequest {
  /** Tweens with the same key replace each other (retargeting). */
  key: string;
  category?: DiagramMotionCategory;
  from: DiagramTweenValues;
  to: DiagramTweenValues;
  onFrame: (values: DiagramTweenValues, progress: number) => void;
  /** Overrides the resolved duration (ms). */
  duration?: number;
  delay?: number;
}

export type DiagramTweenOutcome = 'completed' | 'interrupted' | 'snapped' | 'skipped';

export interface DiagramTweenResult {
  key: string;
  outcome: DiagramTweenOutcome;
  values: DiagramTweenValues;
}

export type DiagramAnimationEventType = 'start' | 'end' | 'cancel' | 'config-change';

export interface DiagramAnimationEvent {
  type: DiagramAnimationEventType;
  key?: string;
  category?: DiagramMotionCategory;
  outcome?: DiagramTweenOutcome;
  previous?: boolean;
  next?: boolean;
}

interface ActiveTween {
  request: DiagramTweenRequest;
  start: number;
  duration: number;
  ease: DiagramEasingFn;
  current: DiagramTweenValues;
  cancelFrame: () => void;
  resolve: (r: DiagramTweenResult) => void;
}

/** Runs interruptible tweens with per-category configuration. */
export class DiagramAnimationController {
  private config: DiagramAnimationConfig;
  private reduced = false;
  private active = new Map<string, ActiveTween>();
  private listeners = new Set<(event: DiagramAnimationEvent) => void>();
  private degraded = false;

  constructor(
    private readonly clock: DiagramAnimationClock,
    config: DiagramAnimationConfig = {},
  ) {
    this.config = { ...config };
  }

  getConfig(): DiagramAnimationConfig {
    return this.config;
  }

  /** Replaces the configuration; emits one config-change event only when the effective enabled state flips. */
  setConfig(next: DiagramAnimationConfig): void {
    const before = this.isEnabled();
    this.config = { ...next };
    const after = this.isEnabled();
    if (!after) this.finishAll();
    if (before !== after) this.emit({ type: 'config-change', previous: before, next: after });
  }

  setEnabled(enabled: boolean): void {
    this.setConfig({ ...this.config, enabled });
  }

  setReducedMotion(reduced: boolean): void {
    if (this.reduced === reduced) return;
    const before = this.isEnabled();
    this.reduced = reduced;
    const after = this.isEnabled();
    if (!after) this.finishAll();
    if (before !== after) this.emit({ type: 'config-change', previous: before, next: after });
  }

  /** Effective state, including the reduced-motion override and adaptive degradation. */
  isEnabled(): boolean {
    return isAnimationEffective(this.config, this.reduced) && !this.degraded;
  }

  /** Adaptive degradation switches continuous and decorative effects off. */
  setDegraded(degraded: boolean): void {
    this.degraded = degraded;
    if (degraded) this.finishAll();
  }

  resolve(category?: DiagramMotionCategory): DiagramResolvedAnimation {
    const r = resolveAnimation(this.config, category, this.reduced);
    return this.degraded ? { ...r, enabled: false, duration: 0 } : r;
  }

  on(listener: (event: DiagramAnimationEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  get running(): number {
    return this.active.size;
  }

  private emit(event: DiagramAnimationEvent): void {
    for (const l of [...this.listeners]) l(event);
  }

  /** Starts a tween. When animation is off the end state is applied at once and the promise resolves `skipped`. */
  tween(request: DiagramTweenRequest): Promise<DiagramTweenResult> {
    const resolved = this.resolve(request.category);
    const prior = this.active.get(request.key);
    // Retargeting starts from where the interrupted tween currently is.
    const from = prior ? { ...prior.current } : { ...request.from };
    if (prior) this.stop(request.key, 'interrupted');
    const duration = request.duration ?? resolved.duration;
    if (!resolved.enabled || duration <= 0) {
      request.onFrame({ ...request.to }, 1);
      return Promise.resolve({ key: request.key, outcome: 'skipped', values: { ...request.to } });
    }
    return new Promise((resolve) => {
      const start = this.clock.now() + (request.delay ?? 0);
      const tween: ActiveTween = {
        request: { ...request, from },
        start,
        duration,
        ease: resolved.ease,
        current: { ...from },
        cancelFrame: () => undefined,
        resolve,
      };
      this.active.set(request.key, tween);
      this.emit({ type: 'start', key: request.key, category: request.category });
      const step = (time: number) => {
        if (this.active.get(request.key) !== tween) return;
        const raw = (time - tween.start) / tween.duration;
        const p = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
        const e = tween.ease(p);
        for (const k of Object.keys(request.to))
          tween.current[k] = (tween.request.from[k] ?? 0) + ((request.to[k] ?? 0) - (tween.request.from[k] ?? 0)) * e;
        if (p >= 1) {
          tween.current = { ...request.to };
          request.onFrame({ ...tween.current }, 1);
          this.stop(request.key, 'completed');
          return;
        }
        request.onFrame({ ...tween.current }, p);
        tween.cancelFrame = this.clock.frame(step);
      };
      tween.cancelFrame = this.clock.frame(step);
    });
  }

  private stop(key: string, outcome: DiagramTweenOutcome): void {
    const t = this.active.get(key);
    if (!t) return;
    this.active.delete(key);
    t.cancelFrame();
    this.emit({ type: outcome === 'completed' ? 'end' : 'cancel', key, category: t.request.category, outcome });
    t.resolve({ key, outcome, values: { ...t.current } });
  }

  /** Snaps every in-flight tween to its target within one frame. */
  finishAll(): void {
    for (const key of [...this.active.keys()]) {
      const t = this.active.get(key)!;
      t.current = { ...t.request.to };
      t.request.onFrame({ ...t.current }, 1);
      this.stop(key, 'snapped');
    }
  }

  cancel(key: string): void {
    this.stop(key, 'interrupted');
  }
}

export interface DiagramSequenceStep {
  /** Steps with the same `at` run in parallel; `at` is the start offset in ms. */
  at?: number;
  run: (controller: DiagramAnimationController) => Promise<unknown>;
}

/** Runs a choreographed sequence: each step starts at its offset; resolves when all finished. */
export async function runDiagramSequence(
  controller: DiagramAnimationController,
  clock: DiagramAnimationClock,
  steps: readonly DiagramSequenceStep[],
): Promise<void> {
  const pending: Promise<unknown>[] = [];
  for (const s of steps) {
    const at = s.at ?? 0;
    if (at <= 0 || !controller.isEnabled()) pending.push(s.run(controller));
    else
      pending.push(
        new Promise((resolve) => {
          const t0 = clock.now();
          const wait = (time: number) => {
            if (time - t0 >= at) void s.run(controller).then(resolve);
            else clock.frame(wait);
          };
          clock.frame(wait);
        }),
      );
  }
  await Promise.all(pending);
}

/** Linear interpolation of arbitrary numeric properties (the custom property tweening API). */
export function interpolateProperties(
  from: DiagramTweenValues,
  to: DiagramTweenValues,
  t: number,
): DiagramTweenValues {
  const out: DiagramTweenValues = {};
  for (const k of Object.keys(to)) out[k] = (from[k] ?? 0) + ((to[k] ?? 0) - (from[k] ?? 0)) * t;
  return out;
}

/**
 * Adaptive degradation: feed frame durations; when the average of the last
 * `window` frames exceeds `budgetMs` the monitor reports a degraded state and
 * recovers after the same number of good frames.
 */
export class DiagramFrameBudget {
  private samples: number[] = [];
  private good = 0;
  degraded = false;
  constructor(
    private readonly budgetMs = 24,
    private readonly window = 10,
  ) {}
  push(frameMs: number): boolean {
    this.samples.push(frameMs);
    if (this.samples.length > this.window) this.samples.shift();
    if (this.samples.length < this.window) return this.degraded;
    const avg = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    if (avg > this.budgetMs) {
      this.degraded = true;
      this.good = 0;
    } else if (this.degraded && (this.good += 1) >= this.window) {
      this.degraded = false;
      this.samples = [];
    }
    return this.degraded;
  }
}
