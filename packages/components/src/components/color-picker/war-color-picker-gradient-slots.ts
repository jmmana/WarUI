import type { SwatchesHost } from './features.js';
import { S, css, cfg, output, live, type Slot, activeSlot, fullColor, replace, pushColor } from './gradient-state.js';
import { toGradientCSS, fallbackGradient, parseGradient, type WarColorPickerGradient } from './gradient.js';
import { normalize } from './color.js';
import { hex, type Full } from './war-color-picker-gradient-internals.js';

export /* ---------- display text, copy ---------- */
function displayText(host: SwatchesHost): string {
  const st = S(host);
  const main = css(host);
  let text = main;
  if (cfg(host, 'interpolationFallback', false) && st.g.space)
    text = `background: ${toGradientCSS(fallbackGradient(st.g), output(host))};\nbackground: ${main};`;
  else if (cfg(host, 'includeProperty', false)) text = `background: ${main};`;
  return text;
}

export async function copyText(host: SwatchesHost): Promise<string> {
  const text = displayText(host);
  const nav = host.ownerDocument.defaultView?.navigator;
  try {
    if (!nav?.clipboard) throw new Error('no clipboard');
    await nav.clipboard.writeText(text);
  } catch {
    const area = host.ownerDocument.createElement('textarea');
    area.value = text;
    host.ownerDocument.body.append(area);
    area.select();
    try {
      host.ownerDocument.execCommand('copy');
    } catch {
      /* nothing else to try */
    }
    area.remove();
  }
  const st = S(host);
  st.copied = true;
  window.clearTimeout(st.timer);
  st.timer = window.setTimeout(() => {
    st.copied = false;
    host.requestUpdate();
  }, 2000);
  host.event('copy', { text });
  live(host, 'Copied');
  return text;
}


export /* ---------- slots ---------- */
const slotList = (host: SwatchesHost) => cfg<Slot[]>(host, 'slots', []);

const currentValue = (host: SwatchesHost): string =>
  S(host).mode === 'gradient' ? css(host) : hex(normalize(host.color));

export function storeSlot(host: SwatchesHost) {
  const st = S(host);
  const slot = activeSlot(host);
  if (slot) st.slotVals[slot.id] = currentValue(host);
}

export function loadSlot(host: SwatchesHost, id: string) {
  const st = S(host);
  const v = st.slotVals[id];
  if (v === undefined) return;
  if (/gradient\(/i.test(v)) {
    const r = parseGradient(v, (t) => fullColor(host, t));
    if (r.ok) {
      st.mode = 'gradient';
      replace(host, r.gradient);
      pushColor(host);
    }
  } else {
    const c = fullColor(host, v);
    st.mode = 'solid';
    if (c) host.color = c;
  }
}

export function setActiveSlot(host: SwatchesHost, id: string): boolean {
  const st = S(host);
  if (!slotList(host).some((s) => s.id === id) || id === activeSlot(host)?.id)
    return false;
  storeSlot(host);
  st.active = id;
  loadSlot(host, id);
  host.event('slotChange', { activeSlot: id });
  host.requestUpdate();
  return true;
}

const slotKind = (v: string | undefined) =>
  v && /gradient\(/i.test(v) ? 'gradient' : 'solid';

const slotAllows = (slot: Slot, kind: string) =>
  !slot.allowedModes || slot.allowedModes.includes(kind as 'solid');

export function swapReason(host: SwatchesHost): string | undefined {
  const [a, b] = slotList(host);
  if (!a || !b) return 'Swap needs two slots.';
  storeSlot(host);
  const st = S(host);
  if (
    !slotAllows(b, slotKind(st.slotVals[a.id])) ||
    !slotAllows(a, slotKind(st.slotVals[b.id]))
  )
    return 'Swap unavailable: a gradient cannot move into a solid-only slot.';
  return undefined;
}

export function swapSlots(host: SwatchesHost): boolean {
  if (swapReason(host)) return false;
  const [a, b] = slotList(host) as [Slot, Slot];
  const st = S(host);
  [st.slotVals[a.id], st.slotVals[b.id]] = [
    st.slotVals[b.id]!,
    st.slotVals[a.id]!,
  ];
  loadSlot(host, activeSlot(host)!.id);
  host.event('valueChange', { value: { ...st.slotVals }, format: 'slots' });
  host.requestUpdate();
  return true;
}

export const slotValue = (
  host: SwatchesHost,
  id: string | undefined,
): WarColorPickerGradient | Full | undefined => {
  if (!id) return undefined;
  storeSlot(host);
  const v = S(host).slotVals[id];
  if (v === undefined) return undefined;
  if (slotKind(v) === 'gradient') {
    const r = parseGradient(v, (t) => fullColor(host, t));
    return r.ok ? r.gradient : undefined;
  }
  return fullColor(host, v);
};
