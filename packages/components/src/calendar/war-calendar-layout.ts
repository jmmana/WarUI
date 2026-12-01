/**
 * WarCalendar layout controller (CALE-A01-F07..F09, issue #241).
 *
 * Framework-free. It decorates a mounted `WarCalendar` with:
 *
 * - F07 aspect-ratio sizing (`sizing: 'aspect'`, `aspectRatio`, `aspectTarget`)
 * - F08 min/max size constraints (`minWidth`, `maxWidth`, `minHeight`, `maxHeight`)
 * - F09 responsive breakpoints (`breakpoints`, `activeBreakpoint`,
 *   `breakpointchange`, `data-breakpoint`, `war-calendar--bp-<name>`)
 *
 * Defaults:
 *
 * | option       | default                                 | notes                                  |
 * | ------------ | --------------------------------------- | -------------------------------------- |
 * | aspectRatio  | 1.35                                    | number or 'w/h' string, must be > 0    |
 * | aspectTarget | 'root'                                  | 'body' adds the chrome height on top   |
 * | breakpoints  | xs 0, sm 480, md 768, lg 1024           | min-width semantics, largest match wins |
 * | constraints  | none                                    | px number or "px"/"rem" string         |
 *
 * Rules:
 *
 * - Ratio: a number, or a `'w/h'` string. Anything else (0, negative,
 *   non-finite, malformed) falls back to the default with a warning.
 * - Aspect height is `width / ratio` for `'root'`, and
 *   `width / ratio + chrome` for `'body'` (chrome = header + toolbar + footer).
 *   When the chrome alone exceeds a root-targeted height, the body is squeezed
 *   and scrolls (`overflow: auto`) instead of being clipped.
 * - Order: constraints are applied after the sizing calculation. The width is
 *   clamped first, the height is derived from the clamped width and then
 *   clamped itself, so a constraint always beats the ratio. When min is
 *   greater than max, min wins and a warning is logged.
 * - Breakpoints: an object (`{ sm: 480 }`) or an array (`[{ name, minWidth }]`).
 *   Entries are sorted by ascending width; entries with an equal width keep
 *   their definition order and the later one wins. A width below the smallest
 *   threshold uses the smallest entry. Duplicate names throw. An empty
 *   definition yields one implicit `default` breakpoint. No event is fired for
 *   the first evaluation; `breakpointchange` only fires on a real change.
 *
 * The controller only acts on `sizing: 'aspect'`; the other sizing modes
 * (fixed, auto, fill) are outside this slice. Constraints and breakpoints work
 * regardless of the sizing mode. Call `attach()` again after a calendar is
 * unmounted and mounted again, and `refresh()` after changing region content.
 */
import type { WarCalendar } from './war-calendar.js';

export type SizingMode = 'fixed' | 'auto' | 'fill' | 'aspect';
export type AspectTarget = 'root' | 'body';
/** A px number, or a string such as `'320px'` / `'20rem'`. `null`/`undefined` removes it. */
export type SizeConstraint = number | string | null | undefined;

export interface SizeConstraints {
  minWidth?: SizeConstraint;
  maxWidth?: SizeConstraint;
  minHeight?: SizeConstraint;
  maxHeight?: SizeConstraint;
}

export interface ResolvedConstraints {
  readonly minWidth: number | undefined;
  readonly maxWidth: number | undefined;
  readonly minHeight: number | undefined;
  readonly maxHeight: number | undefined;
}

export interface Breakpoint {
  readonly name: string;
  readonly minWidth: number;
}

export type BreakpointDefinition =
  | Readonly<Record<string, number>>
  | readonly { readonly name: string; readonly minWidth: number }[];

export interface WarCalendarLayoutOptions extends SizeConstraints {
  sizing?: SizingMode;
  aspectRatio?: number | string;
  aspectTarget?: AspectTarget;
  breakpoints?: BreakpointDefinition;
}

export interface WarCalendarLayoutEventMap {
  breakpointchange: { previous: string; current: string; width: number };
}

export const DEFAULT_ASPECT_RATIO = 1.35;

export const DEFAULT_BREAKPOINTS: readonly Breakpoint[] = Object.freeze([
  Object.freeze({ name: 'xs', minWidth: 0 }),
  Object.freeze({ name: 'sm', minWidth: 480 }),
  Object.freeze({ name: 'md', minWidth: 768 }),
  Object.freeze({ name: 'lg', minWidth: 1024 }),
]);

const CONSTRAINT_KEYS = ['minWidth', 'maxWidth', 'minHeight', 'maxHeight'] as const;
type ConstraintKey = (typeof CONSTRAINT_KEYS)[number];

const NO_CONSTRAINTS: ResolvedConstraints = Object.freeze({
  minWidth: undefined,
  maxWidth: undefined,
  minHeight: undefined,
  maxHeight: undefined,
});

const CONSTRAINT_PROPERTIES: Record<ConstraintKey, string> = {
  minWidth: 'min-inline-size',
  maxWidth: 'max-inline-size',
  minHeight: 'min-block-size',
  maxHeight: 'max-block-size',
};

const BREAKPOINT_NAME = /^[A-Za-z][A-Za-z0-9_-]*$/;

/** Parses a number or a `'w/h'` string. Returns `undefined` when invalid. */
export function parseAspectRatio(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : undefined;
  }
  if (typeof value === 'string') {
    const match = /^(\d+(?:\.\d+)?|\.\d+)\s*\/\s*(\d+(?:\.\d+)?|\.\d+)$/.exec(
      value.trim(),
    );
    if (!match) return undefined;
    const width = Number(match[1]);
    const height = Number(match[2]);
    const ratio = width / height;
    return width > 0 && height > 0 && Number.isFinite(ratio) ? ratio : undefined;
  }
  return undefined;
}

/** Like `parseAspectRatio`, but falls back to the default with a warning. */
export function resolveAspectRatio(value: unknown): number {
  const ratio = parseAspectRatio(value);
  if (ratio !== undefined) return ratio;
  console.warn(
    `WarCalendar: aspectRatio must be a number greater than 0 or a "w/h" string; using ${DEFAULT_ASPECT_RATIO}.`,
  );
  return DEFAULT_ASPECT_RATIO;
}

/** Height for the given width. `chrome` is only added for the `'body'` target. */
export function computeAspectHeight(
  width: number,
  ratio: number,
  target: AspectTarget = 'root',
  chrome = 0,
): number {
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 0;
  const base = safeWidth / ratio;
  return target === 'body' ? base + Math.max(0, chrome) : base;
}

function toPixels(
  value: unknown,
  key: string,
  rootFontSize: number,
  warn: boolean,
): number | undefined {
  if (value === null || value === undefined) return undefined;
  let px: number | undefined;
  if (typeof value === 'number') {
    px = Number.isFinite(value) && value >= 0 ? value : undefined;
  } else if (typeof value === 'string') {
    const match = /^(\d+(?:\.\d+)?|\.\d+)(px|rem)$/.exec(value.trim());
    if (match) {
      const amount = Number(match[1]);
      px = match[2] === 'rem' ? amount * rootFontSize : amount;
    }
  }
  if (px === undefined && warn) {
    console.warn(
      `WarCalendar: ${key} must be a non-negative number of px or a "px"/"rem" length; ignoring ${String(value)}.`,
    );
  }
  return px;
}

/** Converts constraints to px. When min is greater than max, min wins. */
export function resolveConstraints(
  input: SizeConstraints = {},
  rootFontSize = 16,
  warn = true,
): ResolvedConstraints {
  const px = (key: ConstraintKey) =>
    toPixels(input[key], key, rootFontSize, warn);
  const minWidth = px('minWidth');
  let maxWidth = px('maxWidth');
  const minHeight = px('minHeight');
  let maxHeight = px('maxHeight');
  if (minWidth !== undefined && maxWidth !== undefined && minWidth > maxWidth) {
    if (warn) {
      console.warn('WarCalendar: minWidth is greater than maxWidth; minWidth wins.');
    }
    maxWidth = minWidth;
  }
  if (minHeight !== undefined && maxHeight !== undefined && minHeight > maxHeight) {
    if (warn) {
      console.warn('WarCalendar: minHeight is greater than maxHeight; minHeight wins.');
    }
    maxHeight = minHeight;
  }
  return { minWidth, maxWidth, minHeight, maxHeight };
}

/** Clamps a value; min is applied last so it wins over max. */
export function clampDimension(
  value: number,
  min: number | undefined,
  max: number | undefined,
): number {
  let result = value;
  if (max !== undefined) result = Math.min(result, max);
  if (min !== undefined) result = Math.max(result, min);
  return result;
}

export interface AspectSizeOptions {
  ratio: number;
  target?: AspectTarget;
  chrome?: number;
  constraints?: ResolvedConstraints;
}

/**
 * Aspect sizing followed by constraints. A constraint always takes precedence
 * over the ratio, which is relaxed in that case.
 */
export function resolveAspectSize(
  width: number,
  options: AspectSizeOptions,
): { width: number; height: number } {
  const c = options.constraints ?? NO_CONSTRAINTS;
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 0;
  const clampedWidth = clampDimension(safeWidth, c.minWidth, c.maxWidth);
  const height = computeAspectHeight(
    clampedWidth,
    options.ratio,
    options.target ?? 'root',
    options.chrome ?? 0,
  );
  return {
    width: clampedWidth,
    height: clampDimension(height, c.minHeight, c.maxHeight),
  };
}

/**
 * Validates and normalizes breakpoints: ascending by width, an implicit
 * `default` breakpoint when empty. Throws for duplicate or invalid entries.
 */
export function normalizeBreakpoints(
  definition: BreakpointDefinition | null | undefined,
): readonly Breakpoint[] {
  const entries: { name: string; minWidth: number }[] = [];
  if (definition === null || definition === undefined) {
    // empty
  } else if (Array.isArray(definition)) {
    for (const entry of definition as readonly {
      name: string;
      minWidth: number;
    }[]) {
      entries.push({ name: entry.name, minWidth: entry.minWidth });
    }
  } else {
    for (const [name, minWidth] of Object.entries(
      definition as Readonly<Record<string, number>>,
    )) {
      entries.push({ name, minWidth });
    }
  }
  if (entries.length === 0) {
    return Object.freeze([Object.freeze({ name: 'default', minWidth: 0 })]);
  }
  const seen = new Set<string>();
  for (const entry of entries) {
    if (typeof entry.name !== 'string' || !BREAKPOINT_NAME.test(entry.name)) {
      throw new TypeError(
        `WarCalendar: breakpoint name "${String(entry.name)}" is invalid; use letters, digits, "-" or "_", starting with a letter.`,
      );
    }
    if (typeof entry.minWidth !== 'number' || !Number.isFinite(entry.minWidth) || entry.minWidth < 0) {
      throw new RangeError(
        `WarCalendar: breakpoint "${entry.name}" needs a finite minWidth of 0 or more.`,
      );
    }
    if (seen.has(entry.name)) {
      throw new Error(`WarCalendar: duplicate breakpoint name "${entry.name}".`);
    }
    seen.add(entry.name);
  }
  const sorted = [...entries]
    .sort((a, b) => a.minWidth - b.minWidth)
    .map((entry) => Object.freeze({ name: entry.name, minWidth: entry.minWidth }));
  return Object.freeze(sorted);
}

/** Min-width semantics (inclusive); the largest matching entry wins. */
export function evaluateBreakpoint(
  breakpoints: readonly Breakpoint[],
  width: number,
): string {
  const safeWidth = Number.isFinite(width) ? width : 0;
  let match = breakpoints[0];
  for (const breakpoint of breakpoints) {
    if (safeWidth >= breakpoint.minWidth) match = breakpoint;
  }
  return match?.name ?? 'default';
}

function rootFontSize(doc: Document): number {
  const size = parseFloat(
    doc.defaultView?.getComputedStyle(doc.documentElement).fontSize ?? '',
  );
  return Number.isFinite(size) && size > 0 ? size : 16;
}

interface SavedBody {
  readonly overflow: string;
  readonly minBlockSize: string;
}

export class WarCalendarLayout {
  private sizing: SizingMode | undefined;
  private ratio = DEFAULT_ASPECT_RATIO;
  private target: AspectTarget = 'root';
  private constraints: { -readonly [K in ConstraintKey]?: SizeConstraint } = {};
  private table: readonly Breakpoint[] = DEFAULT_BREAKPOINTS;
  private active: string | undefined;
  private root: HTMLElement | undefined;
  private observer: ResizeObserver | undefined;
  private unsubscribe: (() => void) | undefined;
  private savedBlockSize: string | undefined;
  private readonly savedBodies = new WeakMap<HTMLElement, SavedBody>();
  private touchedBody: HTMLElement | undefined;
  private readonly listeners = new Set<
    (detail: WarCalendarLayoutEventMap['breakpointchange']) => void
  >();

  constructor(
    private readonly calendar: WarCalendar,
    options: WarCalendarLayoutOptions = {},
  ) {
    this.apply(options);
  }

  /** Name of the active breakpoint, or `undefined` before `attach()`. */
  get activeBreakpoint(): string | undefined {
    return this.active;
  }

  get breakpoints(): readonly Breakpoint[] {
    return this.table;
  }

  /** Starts managing the mounted calendar. Throws if it is not mounted. */
  attach(): void {
    if (this.root) return;
    const root = this.calendar.getRegionElement('body')?.parentElement ?? null;
    if (!root) {
      throw new Error('WarCalendarLayout: the calendar must be mounted before attach().');
    }
    this.root = root;
    this.unsubscribe = this.calendar.on('regionvisibilitychange', () =>
      this.refresh(),
    );
    if (typeof ResizeObserver === 'function') {
      this.observer = new ResizeObserver(() => this.refresh());
      this.observer.observe(root);
    }
    this.refresh();
  }

  /** Stops managing the calendar and removes everything it applied. */
  detach(): void {
    const root = this.root;
    this.observer?.disconnect();
    this.observer = undefined;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    if (root) {
      this.restoreSizing(root);
      for (const key of CONSTRAINT_KEYS) {
        root.style.removeProperty(CONSTRAINT_PROPERTIES[key]);
      }
      if (this.active) root.classList.remove(`war-calendar--bp-${this.active}`);
      root.removeAttribute('data-breakpoint');
    }
    this.root = undefined;
    this.active = undefined;
  }

  /** Merges options and re-evaluates immediately. Invalid input throws before changing anything. */
  setOptions(options: WarCalendarLayoutOptions): void {
    this.apply(options);
    this.refresh();
  }

  /** Measures the calendar and applies sizing, constraints and breakpoints. */
  refresh(): void {
    const root = this.root;
    if (!root || !this.calendar.mounted) return;
    const constraints = resolveConstraints(
      this.constraints,
      rootFontSize(root.ownerDocument),
      false,
    );
    this.applyConstraintStyles(root, constraints);
    const width = root.getBoundingClientRect().width;

    if (this.sizing === 'aspect') {
      if (width > 0) {
        const size = resolveAspectSize(width, {
          ratio: this.ratio,
          target: this.target,
          chrome: this.target === 'body' ? this.chromeHeight() : 0,
          constraints,
        });
        if (this.savedBlockSize === undefined) {
          this.savedBlockSize = root.style.getPropertyValue('block-size');
        }
        root.style.setProperty('block-size', `${size.height}px`);
        this.prepareBody();
      }
    } else {
      this.restoreSizing(root);
    }

    this.evaluate(root, width);
  }

  on<K extends keyof WarCalendarLayoutEventMap>(
    type: K,
    listener: (detail: WarCalendarLayoutEventMap[K]) => void,
  ): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private apply(options: WarCalendarLayoutOptions): void {
    if (
      options.aspectTarget !== undefined &&
      options.aspectTarget !== 'root' &&
      options.aspectTarget !== 'body'
    ) {
      throw new RangeError("WarCalendar: aspectTarget must be 'root' or 'body'.");
    }
    const table =
      options.breakpoints !== undefined
        ? normalizeBreakpoints(options.breakpoints)
        : this.table;
    const ratio =
      options.aspectRatio !== undefined
        ? resolveAspectRatio(options.aspectRatio)
        : this.ratio;

    this.table = table;
    this.ratio = ratio;
    if (options.sizing !== undefined) this.sizing = options.sizing;
    if (options.aspectTarget !== undefined) this.target = options.aspectTarget;
    let constraintsChanged = false;
    for (const key of CONSTRAINT_KEYS) {
      if (key in options) {
        this.constraints[key] = options[key];
        constraintsChanged = true;
      }
    }
    // Warn once when constraints change, not on every resize.
    if (constraintsChanged) resolveConstraints(this.constraints, 16, true);
  }

  private chromeHeight(): number {
    let total = 0;
    for (const region of ['header', 'toolbar', 'footer']) {
      const element = this.calendar.getRegionElement(region);
      if (element) total += element.getBoundingClientRect().height;
    }
    return total;
  }

  private applyConstraintStyles(
    root: HTMLElement,
    constraints: ResolvedConstraints,
  ): void {
    for (const key of CONSTRAINT_KEYS) {
      const value = constraints[key];
      if (value === undefined) root.style.removeProperty(CONSTRAINT_PROPERTIES[key]);
      else root.style.setProperty(CONSTRAINT_PROPERTIES[key], `${value}px`);
    }
  }

  /** Lets the body scroll instead of clipping when the chrome exceeds the height. */
  private prepareBody(): void {
    const body = this.calendar.getRegionElement('body');
    if (!body) return;
    if (!this.savedBodies.has(body)) {
      this.savedBodies.set(body, {
        overflow: body.style.getPropertyValue('overflow'),
        minBlockSize: body.style.getPropertyValue('min-block-size'),
      });
    }
    body.style.setProperty('overflow', 'auto');
    body.style.setProperty('min-block-size', '0');
    this.touchedBody = body;
  }

  private restoreSizing(root: HTMLElement): void {
    if (this.savedBlockSize !== undefined) {
      if (this.savedBlockSize) root.style.setProperty('block-size', this.savedBlockSize);
      else root.style.removeProperty('block-size');
      this.savedBlockSize = undefined;
    }
    const body = this.touchedBody;
    const saved = body ? this.savedBodies.get(body) : undefined;
    if (body && saved) {
      for (const [property, value] of [
        ['overflow', saved.overflow],
        ['min-block-size', saved.minBlockSize],
      ] as const) {
        if (value) body.style.setProperty(property, value);
        else body.style.removeProperty(property);
      }
    }
    this.touchedBody = undefined;
  }

  private evaluate(root: HTMLElement, width: number): void {
    const current = evaluateBreakpoint(this.table, width);
    if (current === this.active) return;
    const previous = this.active;
    if (previous !== undefined) root.classList.remove(`war-calendar--bp-${previous}`);
    this.active = current;
    root.classList.add(`war-calendar--bp-${current}`);
    root.setAttribute('data-breakpoint', current);
    if (previous === undefined) return;
    for (const listener of [...this.listeners]) {
      try {
        listener({ previous, current, width });
      } catch (error) {
        console.error(error);
      }
    }
  }
}