import type { SwatchesHost } from './features.js';
import { normalize } from './color.js';
import { type Axis, rec, priv } from './war-color-picker-a11y-internals.js';

/* ---- keyboard model (COLO-A08-F04, F05) ---- */
const KEYS = [
  'ArrowRight',
  'ArrowLeft',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
];

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

const RANGE: Record<Axis, number> = { h: 360, s: 100, v: 100, a: 1 };

const perAxis = (host: SwatchesHost, prop: string, axis: Axis) =>
  (rec(host)[prop] as Partial<Record<Axis, number>> | undefined)?.[axis];

const pos = (n: unknown): number | undefined =>
  typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : undefined;

const AXIS_OF: Record<string, Axis> = {
  hue: 'h',
  alpha: 'a',
  value: 'v',
};

/** Channel moved by a key on one slider, or undefined when the key is not handled. */
function axisFor(
  host: SwatchesHost,
  target: HTMLElement,
  key: string,
): Axis | undefined {
  const panel = target.closest<HTMLElement>('[data-panel]')?.dataset.panel;
  if (!panel || target.dataset.surface) return undefined;
  if (panel !== 'area') return AXIS_OF[panel];
  if (target.dataset.axis) return target.dataset.axis as Axis;
  if (key === 'ArrowUp' || key === 'ArrowDown' || key.startsWith('Page'))
    return 'v';
  if (key === 'Home' || key === 'End')
    return rec(host).homeEndAxisInArea === 'brightness' ? 'v' : 's';
  return 's';
}

/** Resolves the step size for a key press on one channel. */
function resolveKeyStep(
  host: SwatchesHost,
  event: KeyboardEvent,
  axis: Axis,
): number {
  const page = event.key.startsWith('Page');
  const base =
    perAxis(host, 'keyboardStepPerAxis', axis) ??
    pos(axis === 'a' ? rec(host).alphaStep : rec(host).keyboardStep) ??
    (axis === 'a' ? 0.01 : 1);
  let amount = base;
  if (page) {
    const pct =
      perAxis(host, 'pageStepPerAxis', axis) ?? pos(rec(host).pageStep);
    amount =
      pct !== undefined
        ? pct / (axis === 'a' ? 100 : 1)
        : axis === 'a'
          ? base * 10
          : (pos(rec(host).largeStep) ?? 10);
  } else if (event.shiftKey) {
    const mult = pos(rec(host).shiftStepMultiplier);
    amount = mult
      ? base * mult
      : axis === 'a'
        ? base * 10
        : (pos(rec(host).largeStep) ?? 10);
  } else if (event.altKey && pos(rec(host).fineStep)) {
    amount = (rec(host).fineStep as number) / (axis === 'a' ? 100 : 1);
  }
  return amount;
}


/** Emits the keyStep event and calls its callback. */
function emitKeyStep(
  host: SwatchesHost,
  event: KeyboardEvent,
  axis: Axis,
  amount: number,
  before: { h: number; s: number; v: number; a: number },
): void {
  const h = priv(host);
  const detail = {
    key: event.key,
    axis,
    step: amount,
    before,
    after: { ...h.color },
  };
  host.event('keyStep', detail);
  (rec(host).onKeyStep as ((d: unknown) => void) | undefined)?.(detail);
}


export function onKey(host: SwatchesHost, event: KeyboardEvent): void {
  const target = event.target as HTMLElement;
  if (!KEYS.includes(event.key) || !target.matches?.('[role="slider"]')) return;
  const h = priv(host);
  if (h.disabled || h.readonly) return;
  const corner =
    (event.ctrlKey || event.metaKey) &&
    rec(host).areaCornerKeys === true &&
    (event.key === 'Home' || event.key === 'End') &&
    target.closest('[data-panel="area"]') &&
    !target.dataset.surface;
  if ((event.ctrlKey || event.metaKey) && !corner) return;
  const axis = corner ? 's' : axisFor(host, target, event.key);
  if (!axis) return;
  event.preventDefault();
  event.stopPropagation();
  const before = { ...h.color };
  const next = { ...h.color };
  const amount = resolveKeyStep(host, event, axis);
  const max = RANGE[axis];
  const dir =
    event.key === 'ArrowRight' ||
    event.key === 'ArrowUp' ||
    event.key === 'PageUp'
      ? 1
      : -1;
  const wrap = axis === 'h' && rec(host).wrapHue === true;
  const fit = (n: number) =>
    wrap ? ((n % max) + max) % max : Math.min(max, Math.max(0, n));
  if (corner) {
    next.s = event.key === 'Home' ? 0 : 100;
    next.v = event.key === 'Home' ? 100 : 0;
  } else if (event.key === 'Home') next[axis] = 0;
  else if (event.key === 'End') next[axis] = max;
  else next[axis] = fit(round6(h.color[axis] + dir * amount));
  if (axis === 'h' && event.key === 'End') next.h = 360;
  const changed = (['h', 's', 'v', 'a'] as Axis[]).some(
    (k) => round6(normalize(next)[k]) !== round6(before[k]),
  );
  if (!changed) return;
  h.input(next);
  h.commit(before);
  emitKeyStep(host, event, axis, amount, before);
}
