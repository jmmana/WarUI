import type { SwatchesHost } from './features.js';
import { serializeColor, normalize } from './color.js';
import { textValue, S, type WarColorPickerChangeReason, current, emptyOut, hex, rec, mutable, cfg, isBlank } from './war-color-picker-state-internals.js';

export /* ---------- state transitions ---------- */
const snapshot = (host: SwatchesHost) => ({
  value: textValue(host),
  dirty: S(host).dirty,
  touched: S(host).touched,
});

export function flags(host: SwatchesHost, before: ReturnType<typeof snapshot>) {
  const s = S(host);
  const dirty = (textValue(host) ?? '') !== (s.baseline ?? '');
  const changed = dirty !== s.dirty || before.touched !== s.touched;
  s.dirty = dirty;
  if (changed)
    host.event('interactionStateChange', {
      dirty: s.dirty,
      touched: s.touched,
      pristine: !s.dirty,
    });
}

export function detail(
  host: SwatchesHost,
  reason: WarColorPickerChangeReason,
  previous: string | null,
  extra: object = {},
) {
  const s = S(host);
  const c = s.empty ? null : current(host);
  return {
    value: s.empty ? emptyOut(host) : hex(current(host)),
    previousValue: previous,
    formats: c
      ? {
          hex: serializeColor(c, 'hex'),
          rgb: serializeColor(c, 'rgb'),
          hsl: serializeColor(c, 'hsl'),
        }
      : null,
    reason,
    source: s.source ?? (rec(host).inputSource as string | undefined) ?? 'user',
    committed: true,
    ...extra,
  };
}

export function clear(host: SwatchesHost): boolean {
  const s = S(host);
  if (!mutable(host, 'clear') || s.empty) return false;
  const previous = textValue(host);
  const before = snapshot(host);
  s.empty = true;
  s.committed = null;
  s.source = 'api';
  host.event('valueChange', detail(host, 'clear', previous));
  s.source = undefined;
  flags(host, before);
  if (cfg(host, 'required', false)) s.show = s.touched || s.show;
  host.requestUpdate();
  void host.updateComplete.then(() => {
    host.shadowRoot?.querySelector<HTMLElement>('.trigger .swatch')?.focus();
    live(host, 'Color cleared');
  });
  return true;
}

const liveRegion = new WeakMap<SwatchesHost, string>();

function live(host: SwatchesHost, text: string) {
  liveRegion.set(host, text);
  const region = host.shadowRoot?.querySelector('.state-live');
  if (region) region.textContent = text;
}

function targetOf(host: SwatchesHost): { color?: unknown; empty: boolean } {
  const reset = rec(host).resetValue;
  if (reset !== undefined && !isBlank(reset))
    return { color: reset, empty: false };
  const s = S(host);
  if (s.hasDefault) return { color: s.initialDefault, empty: false };
  return { empty: true };
}

export function reset(
  host: SwatchesHost,
  reason: WarColorPickerChangeReason = 'reset',
): boolean {
  if (!mutable(host, 'reset')) return false;
  const t = targetOf(host);
  const s = S(host);
  s.reason = reason;
  if (t.empty) {
    const was = s.empty;
    if (!was) clear(host);
    s.reason = undefined;
    return !was;
  }
  const wasEmpty = s.empty;
  s.empty = false;
  s.source = 'api';
  (host as unknown as { setColor(c: unknown): void }).setColor(t.color);
  if (wasEmpty) {
    s.committed = current(host);
    host.event('valueChange', detail(host, reason, null));
  }
  s.source = undefined;
  s.reason = undefined;
  return true;
}

export function setValue(
  host: SwatchesHost,
  value: unknown,
  options: { emit?: boolean } = {},
): void {
  if (!mutable(host, 'setValue')) return;
  const s = S(host);
  if (isBlank(value) || value === undefined) {
    const was = s.empty;
    s.empty = true;
    s.committed = null;
    if (options.emit && !was)
      host.event('valueChange', detail(host, 'api', null));
    host.requestUpdate();
    return;
  }
  const parsed = host.parseAny(value as string);
  if (!parsed)
    throw new TypeError(
      `WarColorPicker: invalid color value "${JSON.stringify(value)}"`,
    );
  const previous = textValue(host);
  s.empty = false;
  host.color = normalize(parsed);
  s.committed = current(host);
  if (options.emit) {
    s.source = 'api';
    host.event('valueChange', detail(host, 'api', previous));
    s.source = undefined;
  }
  host.requestUpdate();
}
