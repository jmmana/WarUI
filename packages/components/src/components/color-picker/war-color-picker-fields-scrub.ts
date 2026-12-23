import type { FieldsHost } from './features.js';
import { expandExpression, roundTo } from './fields-entry.js';
import { type Spec, draftsOf, problemsOf, type Problem, rec, readNumber, opt, report, num, showNumber } from './war-color-picker-fields-internals.js';
import { liveTimers } from './war-color-picker-fields-live.js';

export const PLAIN_NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?\s*[a-z%]*$/i;

const timers = new WeakMap<FieldsHost, number[]>();

export const stopRepeat = (host: FieldsHost) => {
  for (const t of timers.get(host) ?? []) clearTimeout(t);
  timers.delete(host);
};


export interface FieldContext {
  host: FieldsHost;
  spec: Spec;
  key: string;
  model: string;
  numeric: Spec['numeric'];
  map: ReturnType<typeof draftsOf>;
  bad: ReturnType<typeof problemsOf>;
  problem: Problem | undefined;
  show: boolean;
}


/** Wraps a numeric spec so typed expressions are evaluated before entry. */
function wrapExpressions(host: FieldsHost, spec0: Spec): Spec {
  if (!spec0.numeric || !rec(host).allowExpressions) return spec0;
  return {
    ...spec0,
    enter: (text) => {
      const current = readNumber(host, spec0.model);
      const x = expandExpression(text, current);
      if (!x) return spec0.enter(text);
      host.event('expressionEvaluated', { input: text, result: x.result });
      return spec0.enter(x.text);
    },
  };
}


/** Collects the drafts, problems and flags one field render needs. */
export function createFieldContext(host: FieldsHost, spec0: Spec): FieldContext {
  const spec = wrapExpressions(host, spec0);
  const { key, model, numeric } = spec;
  const map = draftsOf(host),
    bad = problemsOf(host);
  const draft = map.get(key);
  if (draft && draft.base !== model) map.delete(key);
  let problem = bad.get(key);
  if (problem && problem.base !== model) {
    bad.delete(key);
    problem = undefined;
  }
  const show = Boolean(Boolean(opt(host, 'showValidation', false)) && problem);
  return { host, spec, key, model, numeric, map, bad, problem, show };
}


/** Commits the draft text of a field and reports a parse failure. */
export function commitField(ctx: FieldContext): void {
  const { host, spec, key, model, map, bad } = ctx;
  const d = map.get(key);
  if (!d || host.disabled || host.readonly) return;
  map.delete(key);
  window.clearTimeout(liveTimers.get(host));
  liveTimers.delete(host);
  const fail = spec.enter(d.text.trim());
  if (fail) report(host, key, d.text, fail, model);
  else bad.delete(key);
  host.requestUpdate();
}


/** Steps a numeric field up or down by a scaled amount. */
export function stepField(ctx: FieldContext, direction: number, scale: number): void {
  const { host, spec, key, model, numeric, map, bad } = ctx;
  if (!numeric || host.disabled || host.readonly) return;
  const current = readNumber(host, map.get(key)?.text ?? model);
  if (!Number.isFinite(current)) return;
  let next = current + direction * scale * num(host, 'step', 1) * numeric.unit;
  if (!numeric.wrap) next = Math.min(numeric.max, Math.max(numeric.min, next));
  map.delete(key);
  const fail = spec.enter(showNumber(host, next, 4));
  if (fail) report(host, key, String(next), fail, model);
  else bad.delete(key);
  host.requestUpdate();
}


/** Starts the press-and-hold repeat of a stepper button. */
export function holdStepper(ctx: FieldContext, direction: number): void {
  const { host } = ctx;
  stopRepeat(host);
  stepField(ctx, direction, 1);
  const tick = () => {
    stepField(ctx, direction, 1);
    timers.set(host, [
      window.setTimeout(tick, num(host, 'stepRepeatInterval', 60)),
    ]);
  };
  timers.set(host, [
    window.setTimeout(tick, num(host, 'stepRepeatDelay', 400)),
  ]);
}


interface ScrubSession {
  label: HTMLElement;
  start: number;
  last: number;
  moved: number;
  lock: boolean;
  clientX: number;
}


/** Applies one pointer move of a scrub drag. */
function moveScrub(ctx: FieldContext, s: ScrubSession, m: PointerEvent): void {
  const { host, spec, key, numeric } = ctx;
  s.moved += s.lock ? m.movementX : m.clientX - s.clientX - s.moved;
  let value = roundTo(
    s.start + s.moved * num(host, 'scrubSensitivity', 1) * numeric!.unit,
    4,
  );
  if (!numeric!.wrap)
    value = Math.min(numeric!.max, Math.max(numeric!.min, value));
  if (value === s.last) return;
  s.last = value;
  spec.enter(showNumber(host, value, 4));
  host.event('scrub', { channel: key, value, start: s.start });
  host.requestUpdate();
}


/** Ends a scrub drag, restoring the start value when cancelled. */
function endScrub(ctx: FieldContext, s: ScrubSession, cancel: boolean): void {
  const { host, spec, key } = ctx;
  const doc = s.label.ownerDocument;
  if (s.lock && doc.pointerLockElement === s.label) doc.exitPointerLock();
  if (cancel) spec.enter(showNumber(host, s.start, 4));
  host.event('scrubEnd', {
    channel: key,
    value: cancel ? s.start : s.last,
    start: s.start,
    cancelled: cancel,
  });
  host.requestUpdate();
}


/** Starts a label scrub drag that changes a numeric field. */
export function scrubField(ctx: FieldContext, e: PointerEvent): void {
  const { host, key, model, numeric, map } = ctx;
  const label = e.currentTarget as HTMLElement;
  if (!numeric || e.button !== 0 || host.disabled || host.readonly) return;
  e.preventDefault();
  const start = readNumber(host, map.get(key)?.text ?? model);
  if (!Number.isFinite(start)) return;
  const lock = Boolean(rec(host).pointerLock) && 'requestPointerLock' in label;
  if (lock) void label.requestPointerLock();
  else label.setPointerCapture?.(e.pointerId);
  const s: ScrubSession = {
    label,
    start,
    last: start,
    moved: 0,
    lock,
    clientX: e.clientX,
  };
  host.event('scrubStart', { channel: key, value: start, start });
  const finish = (cancel: boolean) => {
    label.removeEventListener('pointermove', move);
    label.removeEventListener('pointerup', up);
    label.removeEventListener('pointercancel', abort);
    label.ownerDocument.removeEventListener('keydown', esc, true);
    endScrub(ctx, s, cancel);
  };
  const move = (m: PointerEvent) => moveScrub(ctx, s, m);
  const up = () => finish(false);
  const abort = () => finish(true);
  const esc = (k: KeyboardEvent) => {
    if (k.key === 'Escape') {
      k.stopPropagation();
      finish(true);
    }
  };
  label.addEventListener('pointermove', move);
  label.addEventListener('pointerup', up);
  label.addEventListener('pointercancel', abort);
  label.ownerDocument.addEventListener('keydown', esc, true);
}
