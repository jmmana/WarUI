/**
 * WarCalendar layout debug overlay (CALE-A01-F27, issue #241).
 *
 * Opt-in and tree-shakeable: nothing in the calendar core imports this
 * module, so it is absent from bundles unless explicitly imported. It makes no
 * network requests and sends no data anywhere.
 *
 * Layout report schema (`getLayoutReport()`):
 *  - mounted: boolean
 *  - sizingMode / breakpoint: string | null (from the optional `info` callback;
 *    null while the sizing and breakpoint features are not available)
 *  - direction: 'ltr' | 'rtl'
 *  - dimensions: { width, height } of the host element
 *  - regions: { header, toolbar, body, footer }, each { width, height } or null
 *  - scroll: elements below the host with auto/scroll overflow and their offsets
 *  - warnings: { code, message }[]
 *
 * Warning catalogue:
 *  - not-mounted: the calendar is not mounted
 *  - host-height-zero: the host height is 0; the message names fill mode when
 *    the sizing mode is 'fill-parent'
 *  - host-width-zero: the host width is 0
 *
 * The overlay is an absolutely positioned, pointer-events: none, aria-hidden
 * child of the host. If the host is statically positioned it is temporarily
 * made `position: relative` and restored when the overlay is turned off.
 * Warnings are also logged to the console once each.
 */
import type { CalendarLike } from './war-calendar-instances.js';

export type LayoutWarningCode =
  | 'not-mounted'
  | 'host-height-zero'
  | 'host-width-zero';

export interface LayoutWarning {
  readonly code: LayoutWarningCode;
  readonly message: string;
}

export interface LayoutInfo {
  sizingMode?: string | null;
  breakpoint?: string | null;
}

export interface LayoutSize {
  readonly width: number;
  readonly height: number;
}

export interface LayoutScrollState {
  readonly element: string;
  readonly scrollTop: number;
  readonly scrollLeft: number;
  readonly scrollHeight: number;
  readonly clientHeight: number;
}

export interface LayoutReport {
  readonly mounted: boolean;
  readonly sizingMode: string | null;
  readonly breakpoint: string | null;
  readonly direction: 'ltr' | 'rtl';
  readonly dimensions: LayoutSize;
  readonly regions: Readonly<
    Record<'header' | 'toolbar' | 'body' | 'footer', LayoutSize | null>
  >;
  readonly scroll: readonly LayoutScrollState[];
  readonly warnings: readonly LayoutWarning[];
}

export interface LayoutDebugOptions {
  debugLayout?: boolean;
  info?: () => LayoutInfo;
}

export interface LayoutDebugController {
  debugLayout: boolean;
  getLayoutReport(): LayoutReport;
  /** Redraws the overlay when it is enabled. */
  refresh(): void;
  dispose(): void;
}

const OVERLAY_ATTRIBUTE = 'data-war-layout-debug';
const SCROLLABLE = /auto|scroll|overlay/;

const round = (value: number): number => Math.round(value * 100) / 100;

function sizeOf(element: Element): LayoutSize {
  const rect = element.getBoundingClientRect();
  return { width: round(rect.width), height: round(rect.height) };
}

function describe(element: Element): string {
  const tag = element.tagName.toLowerCase();
  const first = element.classList[0];
  return first ? `${tag}.${first}` : tag;
}

export function getLayoutReport(
  calendar: CalendarLike,
  info?: () => LayoutInfo,
): LayoutReport {
  const host = calendar.el;
  const view = host.ownerDocument.defaultView;
  const provided = info?.() ?? {};
  const sizingMode = provided.sizingMode ?? null;
  const dimensions = sizeOf(host);
  const warnings: LayoutWarning[] = [];

  if (!calendar.mounted) {
    warnings.push({ code: 'not-mounted', message: 'calendar is not mounted' });
  } else {
    if (dimensions.height === 0) {
      warnings.push({
        code: 'host-height-zero',
        message:
          sizingMode === 'fill-parent'
            ? 'parent height is 0, fill mode cannot resolve'
            : 'host height is 0, the calendar is collapsed',
      });
    }
    if (dimensions.width === 0) {
      warnings.push({
        code: 'host-width-zero',
        message: 'host width is 0, the calendar is collapsed',
      });
    }
  }

  const region = (name: string): LayoutSize | null => {
    const element = calendar.getRegionElement(name);
    return element ? sizeOf(element) : null;
  };

  const scroll: LayoutScrollState[] = [];
  if (view) {
    for (const element of host.querySelectorAll<HTMLElement>('*')) {
      if (element.closest(`[${OVERLAY_ATTRIBUTE}]`)) continue;
      const computed = view.getComputedStyle(element);
      const scrollable = [
        computed.overflow,
        computed.overflowX,
        computed.overflowY,
      ].some((value) => SCROLLABLE.test(value));
      if (!scrollable) continue;
      scroll.push({
        element: describe(element),
        scrollTop: element.scrollTop,
        scrollLeft: element.scrollLeft,
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
      });
    }
  }

  return {
    mounted: calendar.mounted,
    sizingMode,
    breakpoint: provided.breakpoint ?? null,
    direction: view?.getComputedStyle(host).direction === 'rtl' ? 'rtl' : 'ltr',
    dimensions,
    regions: {
      header: region('header'),
      toolbar: region('toolbar'),
      body: region('body'),
      footer: region('footer'),
    },
    scroll,
    warnings,
  };
}

export function attachLayoutDebug(
  calendar: CalendarLike,
  options: LayoutDebugOptions = {},
): LayoutDebugController {
  const host = calendar.el;
  const doc = host.ownerDocument;
  let enabled = false;
  let overlay: HTMLElement | undefined;
  let restorePosition: (() => void) | undefined;
  let observer: ResizeObserver | undefined;
  let logged = new Set<string>();

  const report = (): LayoutReport => getLayoutReport(calendar, options.info);

  const line = (parent: HTMLElement, text: string, color?: string): void => {
    const item = doc.createElement('div');
    item.textContent = text;
    if (color) item.style.color = color;
    parent.append(item);
  };

  const draw = (): void => {
    if (!enabled) return;
    const data = report();
    if (!overlay) {
      overlay = doc.createElement('div');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.setAttribute(OVERLAY_ATTRIBUTE, '');
      overlay.style.cssText =
        'position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none;z-index:2147483647';
      const position = doc.defaultView?.getComputedStyle(host).position ?? '';
      if (position === '' || position === 'static') {
        const original = host.style.position;
        host.style.position = 'relative';
        restorePosition = () => {
          host.style.position = original;
        };
      }
      host.append(overlay);
    }
    overlay.replaceChildren();

    const hostRect = host.getBoundingClientRect();
    for (const name of ['header', 'toolbar', 'body', 'footer']) {
      const element = calendar.getRegionElement(name);
      if (!element) continue;
      const rect = element.getBoundingClientRect();
      const box = doc.createElement('div');
      box.style.cssText =
        `position:absolute;box-sizing:border-box;outline:1px dashed #d0021b;` +
        `left:${rect.left - hostRect.left}px;top:${rect.top - hostRect.top}px;` +
        `width:${rect.width}px;height:${rect.height}px;` +
        'font:10px monospace;color:#d0021b';
      box.textContent = name;
      overlay.append(box);
    }

    const badge = doc.createElement('div');
    badge.style.cssText =
      'position:absolute;top:0;inset-inline-start:0;background:rgba(0,0,0,0.8);' +
      'color:#fff;font:12px monospace;padding:2px 6px;white-space:pre';
    line(badge, `sizing: ${data.sizingMode ?? 'unknown'}`);
    line(badge, `size: ${data.dimensions.width} x ${data.dimensions.height}`);
    line(badge, `breakpoint: ${data.breakpoint ?? 'unknown'}`);
    line(badge, `direction: ${data.direction}`);
    for (const [name, size] of Object.entries(data.regions)) {
      line(badge, `${name}: ${size ? `${size.width} x ${size.height}` : 'hidden'}`);
    }
    for (const warning of data.warnings) {
      line(badge, `warning: ${warning.message}`, '#ffb4b4');
    }
    overlay.append(badge);

    for (const warning of data.warnings) {
      if (!logged.has(warning.message)) {
        console.warn(`WarCalendar layout: ${warning.message}`);
      }
    }
    logged = new Set(data.warnings.map((warning) => warning.message));
  };

  const teardown = (): void => {
    overlay?.remove();
    overlay = undefined;
    restorePosition?.();
    restorePosition = undefined;
    observer?.disconnect();
    observer = undefined;
    logged = new Set();
  };

  const unsubscribe = calendar.on('regionvisibilitychange', draw);

  const controller: LayoutDebugController = {
    get debugLayout() {
      return enabled;
    },
    set debugLayout(value: boolean) {
      const next = Boolean(value);
      if (next === enabled) return;
      enabled = next;
      if (next) {
        if (typeof ResizeObserver !== 'undefined') {
          observer = new ResizeObserver(() => draw());
          observer.observe(host);
        }
        draw();
      } else {
        teardown();
      }
    },
    getLayoutReport: report,
    refresh: draw,
    dispose() {
      unsubscribe();
      enabled = false;
      teardown();
    },
  };

  if (options.debugLayout) controller.debugLayout = true;
  return controller;
}