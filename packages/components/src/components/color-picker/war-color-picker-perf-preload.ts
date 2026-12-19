import { track, listen } from './teardown.js';
import { type Host, now, priv, call, rec } from './war-color-picker-perf-internals.js';
import { timeout } from './war-color-picker-perf-scheduling.js';

/* ---- prewarm ---- */
let loader: (() => Promise<unknown>) | undefined;

let chunk: Promise<unknown> | undefined;

export function registerPreloader(
  fn: (() => Promise<unknown>) | undefined,
): void {
  loader = fn;
  chunk = undefined;
}

export const preloads = { calls: 0 };

export function preload(h: Host, trigger: string): Promise<unknown> {
  if (!chunk) {
    preloads.calls++;
    chunk = loader ? loader() : Promise.resolve();
  }
  const detail = { trigger, at: now() };
  priv(h).event('prewarm', detail);
  call(h, 'onPrewarm', detail);
  return chunk;
}

const prewarmed = new WeakSet<object>();

export function prewarm(h: Host): void {
  const how = rec(h).prewarm as string | undefined;
  if (!how || how === 'none' || prewarmed.has(h)) return;
  prewarmed.add(h);
  track(h, () => prewarmed.delete(h));
  const delay = Number(rec(h).prewarmDelayMs) || 0;
  const fire = () => void preload(h, how);
  if (how === 'hover' || how === 'focus') {
    const on = how === 'hover' ? 'pointerenter' : 'focusin';
    const off = how === 'hover' ? 'pointerleave' : 'focusout';
    let stop: (() => void) | undefined;
    listen(h, h, on, () => {
      stop?.();
      stop = timeout(h, fire, delay);
    });
    listen(h, h, off, () => stop?.());
  } else if (how === 'idle') {
    const win = h.ownerDocument.defaultView;
    if (win?.requestIdleCallback) {
      const id = win.requestIdleCallback(fire);
      track(h, () => win.cancelIdleCallback(id));
    } else timeout(h, fire, delay || 1);
  } else if (how === 'visible' && typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        timeout(h, fire, delay);
      }
    });
    io.observe(h);
    track(h, () => io.disconnect());
  }
}


/* ---- color-space modules ---- */
export interface ColorSpaceModule {
  readonly name: string;
  readonly parse?: (text: string) => unknown;
  readonly format?: (value: unknown) => string;
}

const spaces = new Map<string, ColorSpaceModule>();

export function defineColorSpace(def: ColorSpaceModule): ColorSpaceModule {
  return Object.freeze({ ...def, name: def.name.toLowerCase() });
}

export function registerColorSpace(def: ColorSpaceModule): boolean {
  const name = def.name.toLowerCase();
  if (spaces.has(name)) return false;
  spaces.set(name, defineColorSpace(def));
  return true;
}

export const registeredColorSpaces = (): string[] => [...spaces.keys()];

function spaceOf(text: string): string | undefined {
  const t = text.trim();
  if (t.startsWith('#')) return 'hex';
  const m = /^([a-z][a-z0-9-]*)\(/i.exec(t);
  return m
    ? m[1]!.toLowerCase().replace(/^(rgba|hsla)$/, (x) => x.slice(0, 3))
    : undefined;
}

function allowedSpace(h: Host, text: string): boolean {
  const list = rec(h).colorSpaces;
  const space = spaceOf(text);
  if (!Array.isArray(list) || !space) return true;
  const names = list.map((x: unknown) =>
    (typeof x === 'string' ? x : (x as ColorSpaceModule).name).toLowerCase(),
  );
  return names.includes(space);
}

export function guardInput(h: Host, e: Event): void {
  const t = e.target as HTMLInputElement | null;
  let text: string | undefined;
  if (e.type === 'paste')
    text = (e as ClipboardEvent).clipboardData?.getData('text');
  else if (
    t &&
    'value' in t &&
    (e.type === 'change' || (e as KeyboardEvent).key === 'Enter')
  )
    text = t.value;
  if (!text || allowedSpace(h, text)) return;
  e.stopImmediatePropagation();
  e.preventDefault();
  const detail = { raw: text, space: spaceOf(text) };
  priv(h).event('unsupportedColorSpace', detail);
  call(h, 'onUnsupportedColorSpace', detail);
}
