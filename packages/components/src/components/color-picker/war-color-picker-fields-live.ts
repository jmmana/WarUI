import type { FieldsHost } from './features.js';
import type { WarColorPickerColor } from './color.js';
import type { TemplateResult } from 'lit';
import { opt, rec, type Spec, num, check, draftsOf } from './war-color-picker-fields-internals.js';
import { readText, hexText, HEX, type Read, readAny } from './war-color-picker-fields-parse.js';
import { field } from './war-color-picker-fields-input.js';

export const gamutBadge = new WeakMap<FieldsHost, string>();

/** Reports a colour mapped into sRGB and shows the badge; clears it for in-gamut values. */
export function noteGamut(
  host: FieldsHost,
  input: string,
  r: { color: WarColorPickerColor; distance?: number },
): void {
  if (!r.distance || opt<string>(host, 'gamut', 'srgb') === 'none') {
    gamutBadge.delete(host);
    return;
  }
  gamutBadge.set(host, 'Adjusted to sRGB');
  host.event('gamutMap', {
    input,
    original: r.color,
    mapped: host.parseAny(r.color) ?? r.color,
    distance: r.distance,
  });
}

/** Colour before the first live edit, so one commit fires one valueChange. */
export const liveBase = new WeakMap<FieldsHost, Required<WarColorPickerColor>>();

export const liveTimers = new WeakMap<FieldsHost, number>();

export function apply(host: FieldsHost, color: WarColorPickerColor): void {
  const base = liveBase.get(host);
  if (!base) return host.setColor(color);
  liveBase.delete(host);
  const h = rec(host) as unknown as {
    input(c: WarColorPickerColor): void;
    commit(b: WarColorPickerColor): void;
  };
  const now = host.color as unknown as Record<string, number>;
  const next = color as unknown as Record<string, number | undefined>;
  if (
    !['h', 's', 'v', 'a'].every(
      (k) => Math.abs(now[k]! - (next[k] ?? 1)) < 1e-9,
    )
  )
    h.input(color);
  h.commit(base);
}

export function livePreview(host: FieldsHost, spec: Spec, text: string): void {
  if (opt<string>(host, 'updateMode', 'commit') !== 'live' || !spec.preview)
    return;
  const run = () => {
    liveTimers.delete(host);
    const color = spec.preview!(text);
    if (!color || !host.isConnected) return;
    if (!liveBase.has(host)) liveBase.set(host, { ...host.color });
    (rec(host) as unknown as { input(c: WarColorPickerColor): void }).input(
      color,
    );
  };
  window.clearTimeout(liveTimers.get(host));
  const wait = num(host, 'debounceMs', 0);
  if (wait > 0) liveTimers.set(host, window.setTimeout(run, wait));
  else run();
}

/** Flushes a pending debounce so blur or Enter never loses the last keystrokes. */
export function flushLive(host: FieldsHost, spec: Spec, text: string | undefined) {
  const timer = liveTimers.get(host);
  if (timer === undefined) return;
  window.clearTimeout(timer);
  liveTimers.delete(host);
  const color = text === undefined ? undefined : spec.preview?.(text);
  if (color && !liveBase.has(host)) liveBase.set(host, { ...host.color });
  if (color)
    (rec(host) as unknown as { input(c: WarColorPickerColor): void }).input(
      color,
    );
}

/** Drops uncommitted live edits and restores the colour they started from. */
export function discardLive(host: FieldsHost): void {
  window.clearTimeout(liveTimers.get(host));
  liveTimers.delete(host);
  const base = liveBase.get(host);
  if (!base) return;
  liveBase.delete(host);
  (rec(host) as unknown as { input(c: WarColorPickerColor): void }).input(base);
}


export function hexField(host: FieldsHost): TemplateResult {
  const label = opt(host, 'hexFieldLabel', 'Hex color');
  const resolve = (text: string) => {
    const read = readText(host, text);
    return read;
  };
  return field(host, {
    key: 'hex',
    label,
    title: label,
    model: hexText(host),
    preview(text) {
      // Shorthand needs a commit: 3 digits may be the start of a 6 digit value.
      const digits = HEX.exec(text.trim())?.[1];
      if (!tolerantLive(host) && digits?.length !== 6 && digits?.length !== 8)
        return undefined;
      const r = resolveQuiet(host, text);
      return 'color' in r ? r.color : undefined;
    },
    enter(text) {
      const parsed = resolve(text);
      if ('reason' in parsed) return { reason: parsed.reason };
      const fail = check(host, parsed.color, 'hex');
      if (fail) return fail;
      const before = hexText(host);
      apply(host, parsed.color);
      const value = hexText(host);
      host.event('hexCommit', { value, changed: before !== value });
      if (rec(host).preserveOriginalInput && gamutBadge.has(host))
        draftsOf(host).set('hex', { text, base: value });
      return undefined;
    },
  });
}

const tolerantLive = (host: FieldsHost) => Boolean(rec(host).tolerantParsing);

const resolveQuiet = (host: FieldsHost, text: string): Read =>
  rec(host).tolerantParsing
    ? readAny(host, text)
    : (() => {
        const match = HEX.exec(text.trim());
        const color = match ? host.parseAny(`#${match[1]}`) : undefined;
        return color
          ? { color, format: 'hex' }
          : { reason: 'invalid-hex' as const };
      })();
