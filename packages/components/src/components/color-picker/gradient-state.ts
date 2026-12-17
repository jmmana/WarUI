import type { SwatchesHost } from './features.js';
import { type WarColorPickerGradient, parseGradient, cloneGradient, type WarColorPickerGradientStop, mixColors } from './gradient.js';
import { S, fullColor, live, css, type Slot, cfg } from './gradient-state-internals.js';
import { apply, replace } from './gradient-state-history.js';

/* parsing */
export function setGradient(
  host: SwatchesHost,
  input: string | WarColorPickerGradient,
  options: { history?: boolean } = {},
): boolean {
  let g: WarColorPickerGradient;
  const st = S(host);
  if (typeof input === 'string') {
    const r = parseGradient(input, (t) => fullColor(host, t));
    if (!r.ok) {
      st.error = { message: r.message, offset: r.offset };
      host.event('parseError', { message: r.message, offset: r.offset });
      live(host, `Invalid gradient: ${r.message}`);
      return false;
    }
    g = r.gradient;
  } else g = cloneGradient(input);
  st.error = undefined;
  // locked stops keep their colour and position when a new string arrives
  g.stops.forEach((s, i) => {
    const old = st.g.stops[i];
    if (old?.locked) {
      s.color = old.color;
      s.locked = true;
    }
    if (old?.lockPosition) {
      s.position = old.position;
      s.lockPosition = true;
    }
  });
  if (st.mode !== 'gradient') {
    st.mode = 'gradient';
  }
  if (options.history) apply(host, g, 'load gradient');
  else replace(host, g);
  if (!options.history)
    host.event('gradientChange', {
      gradient: cloneGradient(g),
      css: css(host),
    });
  return true;
}

export const pub = (s: WarColorPickerGradientStop) => ({
  color: { ...s.color },
  position: s.position,
  ...(s.end !== undefined ? { end: s.end } : {}),
  ...(s.locked ? { locked: true } : {}),
  ...(s.lockPosition ? { lockPosition: true } : {}),
});

export const activeSlot = (host: SwatchesHost): Slot | undefined => {
  const slots = cfg<Slot[] | undefined>(host, 'slots', undefined);
  const st = S(host);
  return slots?.find((s) => s.id === st.active) ?? slots?.[0];
};

export { mixColors };
export type { Snapshot, Slot, GState } from './gradient-state-internals.js';
export { rec, S, tint, cfg, fullColor, selIndex, selStop, output, css, live } from './gradient-state-internals.js';
export { snapshot, endGesture, undo, redo, pushColor, apply, replace } from './gradient-state-history.js';
export { lockedAt, clampPos, snap, addStop, removeStop, selectStop, moveStop, setStopColor, setStopPosition, makeHardEdge, splitStop, expandTwoPosition, setHint } from './gradient-state-stops.js';
export { setAngle, setCenter, setType, setRepeating, setRepeatLength, setInterpolation, setMode } from './gradient-state-appearance.js';
