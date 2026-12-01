/**
 * WarCalendar shell extensions (CALE-A01-F22..F24, issue #241).
 *
 * `WarCalendarShell` extends the framework-free `WarCalendar` core using only
 * its public API. It adds shell theming and density (F22), layout direction
 * (F23) and deferred layout in hidden containers (F24).
 *
 * Added options (`WarCalendarShell.shellDefaults`):
 *
 * | option                | default  | notes                                              |
 * | --------------------- | -------- | -------------------------------------------------- |
 * | density               | 'normal' | 'compact' \| 'normal' \| 'comfortable'             |
 * | direction             | 'auto'   | 'ltr' \| 'rtl' \| 'auto' (closest ancestor `dir`)  |
 * | themeClass            | ''       | space separated classes added to the calendar root |
 * | deferLayoutWhenHidden | true     | wait for a non-zero container size before layout   |
 *
 * Added API: `updateSize()`, `resolvedDirection`, `deferred`, and the
 * `layoutdeferred` and `firstpaint` events (via `on`).
 *
 * Theming uses the `--war-cal-*` custom properties listed in
 * `WAR_CALENDAR_TOKENS`. Per-density metrics are in
 * `WAR_CALENDAR_DENSITY_METRICS`. Every token has a CSS fallback, so an unset
 * token falls back to the default.
 *
 * The shell stylesheet is a `<style>` element appended to the host while the
 * calendar is mounted. It only uses logical CSS properties.
 */

import {
  WarCalendar,
  type ResolvedWarCalendarOptions,
  type WarCalendarEventMap,
  type WarCalendarOptions,
} from './war-calendar.js';

export type WarCalendarDensity = 'compact' | 'normal' | 'comfortable';
export type WarCalendarDirection = 'ltr' | 'rtl' | 'auto';

export interface WarCalendarShellOptions extends WarCalendarOptions {
  density?: WarCalendarDensity;
  direction?: WarCalendarDirection;
  themeClass?: string;
  deferLayoutWhenHidden?: boolean;
}

export interface ResolvedWarCalendarShellOptions
  extends ResolvedWarCalendarOptions {
  readonly density: WarCalendarDensity;
  readonly direction: WarCalendarDirection;
  readonly themeClass: string;
  readonly deferLayoutWhenHidden: boolean;
}

export interface WarCalendarShellEventMap extends WarCalendarEventMap {
  layoutdeferred: { reason: 'hidden' };
  firstpaint: { deferred: boolean };
}

/** Per-density metrics. Compact keeps controls at 24px minimum (see tokens). */
export const WAR_CALENDAR_DENSITY_METRICS = Object.freeze({
  compact: {
    regionPaddingBlock: '0.25rem',
    regionPaddingInline: '0.5rem',
    rowHeight: '1.5rem',
  },
  normal: {
    regionPaddingBlock: '0.5rem',
    regionPaddingInline: '0.75rem',
    rowHeight: '2rem',
  },
  comfortable: {
    regionPaddingBlock: '0.75rem',
    regionPaddingInline: '1rem',
    rowHeight: '2.75rem',
  },
} as const);

/** Catalogue of the documented custom properties and their fallbacks. */
export const WAR_CALENDAR_TOKENS = [
  { name: '--war-cal-bg', fallback: 'Canvas', description: 'Shell background.' },
  { name: '--war-cal-fg', fallback: 'CanvasText', description: 'Shell text colour.' },
  {
    name: '--war-cal-color-scheme',
    fallback: 'light dark',
    description: 'Colour scheme of the shell (light, dark or both).',
  },
  {
    name: '--war-cal-border-color',
    fallback: 'GrayText',
    description: 'Shell and region border colour.',
  },
  { name: '--war-cal-border-width', fallback: '1px', description: 'Border width.' },
  { name: '--war-cal-radius', fallback: '0', description: 'Shell corner radius.' },
  { name: '--war-cal-header-bg', fallback: 'transparent', description: 'Header background.' },
  { name: '--war-cal-toolbar-bg', fallback: 'transparent', description: 'Toolbar background.' },
  { name: '--war-cal-body-bg', fallback: 'transparent', description: 'Body background.' },
  { name: '--war-cal-footer-bg', fallback: 'transparent', description: 'Footer background.' },
  {
    name: '--war-cal-region-padding-block',
    fallback: 'per density',
    description: 'Block padding of every region.',
  },
  {
    name: '--war-cal-region-padding-inline',
    fallback: 'per density',
    description: 'Inline padding of every region.',
  },
  {
    name: '--war-cal-row-height',
    fallback: 'per density',
    description: 'Height of body table rows.',
  },
  {
    name: '--war-cal-control-min-size',
    fallback: '24px',
    description: 'Minimum width and height of interactive controls.',
  },
  {
    name: '--war-cal-sticky-shadow',
    fallback: '0 1px 3px rgb(0 0 0 / 0.25)',
    description: 'Shadow of elements marked with the data-sticky attribute.',
  },
] as const;

const DENSITIES: readonly WarCalendarDensity[] = [
  'compact',
  'normal',
  'comfortable',
];
const DIRECTIONS: readonly WarCalendarDirection[] = ['ltr', 'rtl', 'auto'];
const REGION_NAMES = ['header', 'toolbar', 'body', 'footer'] as const;
const POLL_MS = 50;

const ROOT = ':where(.war-calendar[data-war-shell])';
const BORDER = 'var(--war-cal-border-width, 1px) solid var(--war-cal-border-color, GrayText)';

const densityRules = DENSITIES.map((density) => {
  const m = WAR_CALENDAR_DENSITY_METRICS[density];
  return `:where(.war-calendar[data-war-shell][data-density='${density}']) {
  --_war-cal-pb: ${m.regionPaddingBlock};
  --_war-cal-pi: ${m.regionPaddingInline};
  --_war-cal-row: ${m.rowHeight};
}`;
}).join('\n');

const regionBackgrounds = REGION_NAMES.map(
  (region) =>
    `${ROOT} > [data-region='${region}'] { background: var(--war-cal-${region}-bg, transparent); }`,
).join('\n');

const SHELL_CSS = `${densityRules}
${ROOT} {
  color-scheme: var(--war-cal-color-scheme, light dark);
  background: var(--war-cal-bg, Canvas);
  color: var(--war-cal-fg, CanvasText);
  border: ${BORDER};
  border-radius: var(--war-cal-radius, 0);
  overflow: clip;
}
${ROOT} > [data-region] {
  padding-block: var(--war-cal-region-padding-block, var(--_war-cal-pb));
  padding-inline: var(--war-cal-region-padding-inline, var(--_war-cal-pi));
  unicode-bidi: isolate;
}
${regionBackgrounds}
${ROOT} > [data-region='header'],
${ROOT} > [data-region='toolbar'] { border-block-end: ${BORDER}; }
${ROOT} > [data-region='footer'] { border-block-start: ${BORDER}; }
${ROOT} > [data-region='body'] :is(th, td) {
  block-size: var(--war-cal-row-height, var(--_war-cal-row));
}
${ROOT} > [data-region] :is(button, select, [role='button'], input:not([type='hidden'])) {
  min-inline-size: var(--war-cal-control-min-size, 24px);
  min-block-size: var(--war-cal-control-min-size, 24px);
}
${ROOT} [data-sticky] {
  box-shadow: var(--war-cal-sticky-shadow, 0 1px 3px rgb(0 0 0 / 0.25));
}
@media (forced-colors: active) {
  ${ROOT} {
    background: Canvas;
    color: CanvasText;
    border: 1px solid CanvasText;
  }
  ${ROOT} > [data-region] { background: Canvas; }
  ${ROOT} > [data-region='header'],
  ${ROOT} > [data-region='toolbar'] { border-block-end: 1px solid CanvasText; }
  ${ROOT} > [data-region='footer'] { border-block-start: 1px solid CanvasText; }
  ${ROOT} [data-sticky] { box-shadow: none; border-block-end: 1px solid CanvasText; }
}`;

interface ShellSettings {
  density: WarCalendarDensity;
  direction: WarCalendarDirection;
  themeClass: string;
  deferLayoutWhenHidden: boolean;
}

function resolveShell(
  base: ShellSettings,
  input: WarCalendarShellOptions,
): ShellSettings {
  const next = { ...base };
  if (input.density !== undefined) {
    if (!DENSITIES.includes(input.density)) {
      throw new RangeError(
        "WarCalendar: density must be 'compact', 'normal' or 'comfortable'.",
      );
    }
    next.density = input.density;
  }
  if (input.direction !== undefined) {
    if (!DIRECTIONS.includes(input.direction)) {
      throw new RangeError("WarCalendar: direction must be 'ltr', 'rtl' or 'auto'.");
    }
    next.direction = input.direction;
  }
  if (input.themeClass !== undefined) {
    next.themeClass = String(input.themeClass).trim();
  }
  if (input.deferLayoutWhenHidden !== undefined) {
    next.deferLayoutWhenHidden = Boolean(input.deferLayoutWhenHidden);
  }
  return next;
}

/** True when the element has no layout box (display:none, closed details, detached). */
function isHidden(el: HTMLElement): boolean {
  if (el.getClientRects().length === 0) return true;
  const rect = el.getBoundingClientRect();
  return rect.width === 0 && rect.height === 0;
}

/**
 * Converts a distance from the inline start into a `scrollLeft` value.
 * Browsers report `scrollLeft` as 0 at the inline start and negative
 * towards the inline end in right-to-left content.
 */
export function inlineStartToScrollLeft(
  offset: number,
  direction: 'ltr' | 'rtl',
): number {
  return direction === 'rtl' && offset !== 0 ? -offset : offset;
}

/** Inverse of `inlineStartToScrollLeft`. */
export function scrollLeftToInlineStart(
  scrollLeft: number,
  direction: 'ltr' | 'rtl',
): number {
  return direction === 'rtl' && scrollLeft !== 0 ? -scrollLeft : scrollLeft;
}

export class WarCalendarShell extends WarCalendar {
  static readonly shellDefaults = Object.freeze({
    density: 'normal',
    direction: 'auto',
    themeClass: '',
    deferLayoutWhenHidden: true,
  } as const);

  private settings: ShellSettings;
  private waiting = false;
  private stopWatching: (() => void) | undefined;
  private styleElement: HTMLStyleElement | undefined;
  private directionObserver: MutationObserver | undefined;
  private appliedThemeClasses: string[] = [];
  private readonly shellListeners = {
    layoutdeferred: new Set<
      (detail: WarCalendarShellEventMap['layoutdeferred']) => void
    >(),
    firstpaint: new Set<
      (detail: WarCalendarShellEventMap['firstpaint']) => void
    >(),
  };

  constructor(
    el: HTMLElement | string | null | undefined,
    options: WarCalendarShellOptions = {},
  ) {
    super(el, options);
    this.settings = resolveShell({ ...WarCalendarShell.shellDefaults }, options);
  }

  /** The currently resolved options, including the shell options. */
  override get defaults(): ResolvedWarCalendarShellOptions {
    return Object.freeze({ ...super.defaults, ...this.settings });
  }

  /** True while mount is waiting for the container to become visible. */
  get deferred(): boolean {
    return this.waiting;
  }

  /** The effective direction applied to the calendar root. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const { direction } = this.settings;
    if (direction !== 'auto') return direction;
    let node: Element | null = this.el;
    while (node) {
      const value = node.getAttribute('dir')?.toLowerCase();
      if (value === 'ltr' || value === 'rtl') return value;
      node = node.parentElement;
    }
    try {
      const view = this.el.ownerDocument.defaultView;
      if (view?.getComputedStyle(this.el).direction === 'rtl') return 'rtl';
    } catch {
      // No computed style available; fall through to the default.
    }
    return 'ltr';
  }

  override mount(): void {
    if (this.waiting) {
      if (WarCalendar.development) {
        console.warn(
          'WarCalendar: mount() was called while the layout is deferred; ignoring.',
        );
      }
      return;
    }
    if (this.mounted) {
      super.mount();
      return;
    }
    if (this.settings.deferLayoutWhenHidden && isHidden(this.el)) {
      this.waiting = true;
      this.watch();
      this.emitShell('layoutdeferred', { reason: 'hidden' });
      return;
    }
    this.reveal(false);
  }

  override unmount(): void {
    this.waiting = false;
    this.stopWatching?.();
    this.stopWatching = undefined;
    this.directionObserver?.disconnect();
    this.directionObserver = undefined;
    this.styleElement?.remove();
    this.styleElement = undefined;
    this.appliedThemeClasses = [];
    super.unmount();
  }

  /**
   * Merges options. Shell changes are applied to the root immediately and a
   * single batched layout pass is scheduled per frame.
   */
  override setOptions(options: WarCalendarShellOptions): void {
    const next = resolveShell(this.settings, options);
    super.setOptions(options);
    this.settings = next;
    if (this.waiting && !next.deferLayoutWhenHidden) {
      this.waiting = false;
      this.stopWatching?.();
      this.stopWatching = undefined;
      this.reveal(false);
      return;
    }
    if (this.mounted) {
      this.decorate();
      if (options.direction !== undefined) this.syncDirectionWatch();
    }
  }

  /**
   * Re-measures the container. Reveals a deferred calendar when the container
   * is visible, otherwise performs one synchronous layout pass.
   */
  updateSize(): void {
    if (this.waiting) {
      this.check();
      return;
    }
    if (!this.mounted) return;
    this.applyDirection();
    this.setOptions({});
    this.flush();
  }

  override on<K extends keyof WarCalendarShellEventMap>(
    type: K,
    listener: (detail: WarCalendarShellEventMap[K]) => void,
  ): () => void {
    if (type === 'layoutdeferred') {
      const own = listener as unknown as (
        detail: WarCalendarShellEventMap['layoutdeferred'],
      ) => void;
      this.shellListeners.layoutdeferred.add(own);
      return () => {
        this.shellListeners.layoutdeferred.delete(own);
      };
    }
    if (type === 'firstpaint') {
      const own = listener as unknown as (
        detail: WarCalendarShellEventMap['firstpaint'],
      ) => void;
      this.shellListeners.firstpaint.add(own);
      return () => {
        this.shellListeners.firstpaint.delete(own);
      };
    }
    return super.on(
      type as keyof WarCalendarEventMap,
      listener as unknown as (
        detail: WarCalendarEventMap[keyof WarCalendarEventMap],
      ) => void,
    );
  }

  private emitShell<K extends 'layoutdeferred' | 'firstpaint'>(
    type: K,
    detail: WarCalendarShellEventMap[K],
  ): void {
    const set = this.shellListeners[type] as unknown as Set<
      (detail: WarCalendarShellEventMap[K]) => void
    >;
    for (const listener of [...set]) {
      try {
        listener(detail);
      } catch (error) {
        console.error(error);
      }
    }
  }

  private reveal(deferred: boolean): void {
    super.mount();
    this.decorate();
    this.syncDirectionWatch();
    this.emitShell('firstpaint', { deferred });
  }

  private watch(): void {
    if (typeof globalThis.ResizeObserver === 'function') {
      const observer = new globalThis.ResizeObserver(() => this.check());
      observer.observe(this.el);
      this.stopWatching = () => observer.disconnect();
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = (): void => {
      this.check();
      if (this.waiting) timer = setTimeout(poll, POLL_MS);
    };
    timer = setTimeout(poll, POLL_MS);
    this.stopWatching = () => clearTimeout(timer);
  }

  private check(): void {
    if (!this.waiting || isHidden(this.el)) return;
    this.waiting = false;
    this.stopWatching?.();
    this.stopWatching = undefined;
    this.reveal(true);
  }

  private rootElement(): HTMLElement | null {
    return this.getRegionElement('body')?.parentElement ?? null;
  }

  private decorate(): void {
    const root = this.rootElement();
    if (!root) return;
    if (!this.styleElement) {
      const style = this.el.ownerDocument.createElement('style');
      style.setAttribute('data-war-calendar-shell', '');
      style.textContent = SHELL_CSS;
      this.el.append(style);
      this.styleElement = style;
    }
    root.setAttribute('data-war-shell', '');
    root.setAttribute('data-density', this.settings.density);
    this.applyDirection();
    for (const name of this.appliedThemeClasses) root.classList.remove(name);
    this.appliedThemeClasses = this.settings.themeClass
      .split(/\s+/)
      .filter(Boolean);
    root.classList.add(...this.appliedThemeClasses);
  }

  private applyDirection(): void {
    const root = this.rootElement();
    if (!root) return;
    const dir = this.resolvedDirection;
    // Only write on change, otherwise the mutation observer would loop.
    if (root.getAttribute('dir') !== dir) root.setAttribute('dir', dir);
  }

  private syncDirectionWatch(): void {
    this.directionObserver?.disconnect();
    this.directionObserver = undefined;
    if (
      !this.mounted ||
      this.settings.direction !== 'auto' ||
      typeof globalThis.MutationObserver !== 'function'
    ) {
      return;
    }
    const observer = new globalThis.MutationObserver(() => this.applyDirection());
    observer.observe(this.el.getRootNode(), {
      attributes: true,
      attributeFilter: ['dir'],
      subtree: true,
    });
    this.directionObserver = observer;
  }
}