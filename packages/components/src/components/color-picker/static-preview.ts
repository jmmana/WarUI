import { parseColor, serializeColor } from './color.js';

/**
 * Server-safe helpers (no DOM, no globals): static HTML previews, static
 * swatch tables and the progressive upgrade of a preview into the picker.
 */
export type SsrFallback = 'swatch' | 'full-css' | 'none';
export interface StaticPreviewOptions {
  value: string;
  ssrFallback?: SsrFallback;
  /** Stable id seed; derived from the value when omitted. */
  id?: string;
  alpha?: boolean;
}
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** FNV-1a hash used for deterministic ids and class names. */
export function stableHash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}
function hslOf(value: string): { css: string; hex: string; hue: number } {
  const c = parseColor(value) ?? { h: 0, s: 0, v: 0, a: 1 };
  const s = c.s / 100,
    v = c.v / 100,
    l = v * (1 - s / 2),
    sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  const a = c.a ?? 1;
  const css = `hsl(${Math.round(c.h)} ${Math.round(sl * 100)}% ${Math.round(l * 100)}%${a < 1 ? ` / ${a}` : ''})`;
  return { css, hex: serializeColor(c, 'hex'), hue: Math.round(c.h) };
}
export function renderToStaticPreview(options: StaticPreviewOptions): string {
  const mode = options.ssrFallback ?? 'swatch';
  if (mode === 'none') return '';
  const { css, hex, hue } = hslOf(options.value);
  const key = stableHash(options.value);
  const id = options.id ?? `war-cp-${key}`;
  const cls = `war-cp-c-${key}`;
  const area =
    mode === 'full-css'
      ? `.${cls}-area{background:linear-gradient(to top,hsl(0 0% 0%),hsl(0 0% 0% / 0)),linear-gradient(to right,hsl(0 0% 100%),hsl(${hue} 100% 50%));min-block-size:120px}`
      : '';
  const sheet = `<style>.${cls}{background:${css};display:inline-block;inline-size:24px;block-size:24px}${area}</style>`;
  const body =
    mode === 'full-css'
      ? `<div class="war-cp-area ${cls}-area" data-ssr="full-css"></div>`
      : '';
  return `${sheet}<div class="war-cp-static" id="${esc(id)}" data-value="${esc(options.value)}" data-ssr="${mode}"><span class="war-cp-swatch ${cls}" role="img" aria-label="${esc(hex)}"></span><span class="war-cp-hex">${esc(hex)}</span>${body}</div>`;
}
export interface StaticSwatchTable {
  html: string;
  nodesPerSwatch: number;
}
/** One style rule per distinct color and exactly one node per swatch (two with alpha). */
export function renderStaticSwatches(
  values: readonly string[],
  options: { alpha?: boolean } = {},
): StaticSwatchTable {
  const rules = new Map<string, string>();
  const cells = values.map((v, i) => {
    const key = stableHash(v);
    rules.set(key, `.war-cp-c-${key}{background:${hslOf(v).css}}`);
    const inner = options.alpha ? '<i class="war-cp-checker"></i>' : '';
    return `<span class="war-cp-sw war-cp-c-${key}" data-index="${i}" data-value="${esc(v)}" tabindex="0">${inner}</span>`;
  });
  const html = `<style>.war-cp-sw{display:inline-block;inline-size:16px;block-size:16px}${[...rules.values()].join('')}</style>${cells.join('')}`;
  return { html, nodesPerSwatch: options.alpha ? 2 : 1 };
}
export type UpgradeOn = 'none' | 'focus' | 'click';
export interface UpgradeOptions {
  upgradeOn: UpgradeOn;
  create?: (value: string) => HTMLElement;
  onUpgrade?: (detail: {
    index: number;
    value: string;
    editor: HTMLElement;
  }) => void;
}
/** A single delegated listener serves every swatch; the swatches themselves hold none. */
export function upgradeStaticSwatches(
  container: HTMLElement,
  options: UpgradeOptions,
): () => void {
  if (options.upgradeOn === 'none') return () => undefined;
  const type = options.upgradeOn === 'focus' ? 'focusin' : 'click';
  const handler = (event: Event) => {
    const target = (event.target as Element).closest<HTMLElement>('.war-cp-sw');
    if (!target || !container.contains(target)) return;
    const value = target.dataset.value ?? '';
    const editor =
      options.create?.(value) ??
      Object.assign(container.ownerDocument.createElement('war-color-picker'), {
        defaultValue: value,
      });
    target.replaceWith(editor);
    editor.focus();
    options.onUpgrade?.({ index: Number(target.dataset.index), value, editor });
  };
  container.addEventListener(type, handler);
  return () => container.removeEventListener(type, handler);
}
export type HydrateStrategy = 'eager' | 'visible' | 'interaction' | 'idle';
export interface HydrateOptions {
  strategy: HydrateStrategy;
  /** The value the client expects; a different server value is a mismatch. */
  expectedValue?: string;
  onHydrated?: (detail: { id: string; mismatch: boolean }) => void;
  onMismatch?: (detail: { server: string; client: string }) => void;
  create?: (value: string) => HTMLElement;
}
/** Runs the callback on idle time, or after a short timeout without idle support. */
function scheduleIdle(
  el: HTMLElement,
  run: () => void,
  cleanups: (() => void)[],
): void {
  const win = el.ownerDocument.defaultView;
  if (win?.requestIdleCallback) {
    const id = win.requestIdleCallback(run);
    cleanups.push(() => win.cancelIdleCallback(id));
  } else {
    const id = setTimeout(run, 1);
    cleanups.push(() => clearTimeout(id));
  }
}

/** Runs the callback once the element scrolls into view. */
function observeVisible(
  el: HTMLElement,
  run: () => void,
  cleanups: (() => void)[],
): void {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) run();
  });
  io.observe(el);
  cleanups.push(() => io.disconnect());
}

/** Upgrades a static preview into the picker once per instance, replaying a first click. */
export function hydratePreview(
  el: HTMLElement,
  options: HydrateOptions,
): () => void {
  let done = false;
  let clicked = false;
  const cleanups: (() => void)[] = [];
  const run = () => {
    if (done) return;
    done = true;
    for (const c of cleanups) c();
    const server = el.dataset.value ?? '';
    const client = options.expectedValue ?? server;
    const mismatch = client !== server;
    if (mismatch) options.onMismatch?.({ server, client });
    const picker =
      options.create?.(client) ??
      Object.assign(el.ownerDocument.createElement('war-color-picker'), {
        defaultValue: client,
      });
    el.replaceWith(picker);
    options.onHydrated?.({ id: el.id, mismatch });
    if (clicked) (picker as { show?: () => void }).show?.();
  };
  const on = (type: string, fn: EventListener) => {
    el.addEventListener(type, fn);
    cleanups.push(() => el.removeEventListener(type, fn));
  };
  const s = options.strategy;
  if (s === 'eager') run();
  else if (s === 'interaction') {
    on('click', () => {
      clicked = true;
      run();
    });
    on('focusin', run);
    on('pointerenter', run);
  } else if (s === 'idle') {
    scheduleIdle(el, run, cleanups);
  } else if (typeof IntersectionObserver !== 'undefined') {
    observeVisible(el, run, cleanups);
  } else run();
  return () => {
    done = true;
    for (const c of cleanups) c();
  };
}
