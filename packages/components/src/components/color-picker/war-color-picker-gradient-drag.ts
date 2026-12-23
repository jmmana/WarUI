import type { SwatchesHost } from './features.js';
import { S, cfg, moveStop, endGesture, removeStop, replace, selectStop, lockedAt, addStop } from './gradient-state.js';
import { cloneGradient } from './gradient.js';

/* ---------- pointer helpers ---------- */
const track = (host: SwatchesHost) =>
  host.shadowRoot?.querySelector<HTMLElement>('[data-track]') ?? undefined;

export function fromPointer(host: SwatchesHost, e: PointerEvent): number {
  const t = track(host);
  const st = S(host);
  if (!t) return 0;
  const r = t.getBoundingClientRect();
  const span = Number(t.dataset.span) || 100;
  if (t.dataset.ring !== undefined) {
    const dx = e.clientX - (r.left + r.width / 2),
      dy = e.clientY - (r.top + r.height / 2);
    const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    return (deg / 360) * 100;
  }
  const w = r.width || 1;
  void st;
  return Math.min(1, Math.max(0, (e.clientX - r.left) / w)) * span;
}

export type GradientState = ReturnType<typeof S>;


/** Moves the dragged stop to the pointer, or marks it for removal. */
function moveDrag(host: SwatchesHost, st: GradientState, ev: PointerEvent): void {
  const drag = st.drag;
  if (!drag) return;
  const t = track(host);
  if (t && cfg(host, 'removeOnDragOut', false) && !drag.ring) {
    const r = t.getBoundingClientRect();
    st.removing = ev.clientY < r.top - 40 || ev.clientY > r.bottom + 40;
    host.requestUpdate();
    if (st.removing) return;
  }
  const i = st.g.stops.findIndex((s) => s.id === drag.id);
  moveStop(host, i, fromPointer(host, ev), {
    part: drag.part,
    key: `drag:${drag.id}`,
  });
}


/** Ends a stop drag, removing the stop when dragged out. */
function endDrag(host: SwatchesHost, st: GradientState, cleanup: () => void): void {
  const drag = st.drag;
  cleanup();
  st.drag = undefined;
  endGesture(host);
  if (!drag) return;
  const i = st.g.stops.findIndex((s) => s.id === drag.id);
  if (st.removing) {
    st.removing = false;
    removeStop(host, i);
    return;
  }
  host.event('stopMoveEnd', { index: i, position: st.g.stops[i]?.position });
  host.requestUpdate();
}


/** Cancels a stop drag on Escape and restores the start gradient. */
function cancelDrag(
  host: SwatchesHost,
  st: GradientState,
  cleanup: () => void,
  ev: KeyboardEvent,
): void {
  if (ev.key !== 'Escape' || !st.drag) return;
  const d = st.drag;
  cleanup();
  st.drag = undefined;
  st.removing = false;
  st.past.length = d.pastLen;
  endGesture(host);
  replace(host, d.start.g);
  st.sel = d.start.sel;
  host.requestUpdate();
}


export function beginDrag(
  host: SwatchesHost,
  e: PointerEvent,
  index: number,
  part?: 'start' | 'end',
) {
  if (host.disabled || host.readonly || e.button > 0) return;
  const st = S(host);
  const stop = st.g.stops[index];
  if (!stop) return;
  if (st.sel !== stop.id) selectStop(host, index);
  if (lockedAt(host, index).position)
    return void moveStop(host, index, stop.position);
  const doc = host.ownerDocument;
  const ring = track(host)?.dataset.ring !== undefined;
  st.drag = {
    id: stop.id,
    part,
    pastLen: st.past.length,
    start: { g: cloneGradient(st.g), sel: st.sel },
    ring,
  };
  const el = e.currentTarget as HTMLElement | null;
  el?.setPointerCapture?.(e.pointerId);
  const cleanup = () => {
    doc.removeEventListener('pointermove', move);
    doc.removeEventListener('pointerup', up);
    doc.removeEventListener('keydown', key);
  };
  const move = (ev: PointerEvent) => moveDrag(host, st, ev);
  const up = () => endDrag(host, st, cleanup);
  const key = (ev: KeyboardEvent) => cancelDrag(host, st, cleanup, ev);
  doc.addEventListener('pointermove', move);
  doc.addEventListener('pointerup', up);
  doc.addEventListener('keydown', key);
}

export function handleKey(
  host: SwatchesHost,
  e: KeyboardEvent,
  index: number,
  part?: 'start' | 'end',
) {
  if (host.disabled || host.readonly) return;
  const st = S(host);
  const s = st.g.stops[index]!;
  const cur = part === 'end' ? (s.end ?? s.position) : s.position;
  const step = e.shiftKey ? 10 : 1;
  const stops = st.g.stops;
  let handled = true;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
    moveStop(host, index, cur - step, { part, key: `key:${s.id}` });
  else if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
    moveStop(host, index, cur + step, { part, key: `key:${s.id}` });
  else if (e.key === 'Home') moveStop(host, index, 0, { part });
  else if (e.key === 'End')
    moveStop(host, index, st.g.unit === 'px' ? cur : 100, { part });
  else if (e.key === 'Delete' || e.key === 'Backspace') removeStop(host, index);
  else if (e.key === 'Enter')
    host.shadowRoot
      ?.querySelector<HTMLElement>('[data-panel="area"] .area')
      ?.focus();
  else if (e.key === 'Tab' || e.key === 'Escape') handled = false;
  else handled = false;
  if (handled) e.preventDefault();
  void stops;
  endGesture(host);
}

export function trackClick(host: SwatchesHost, e: MouseEvent) {
  if (host.disabled || host.readonly) return;
  if (
    (e.target as HTMLElement).closest('[data-stop-handle],[data-hint-handle]')
  )
    return;
  const t = track(host);
  if (!t) return;
  const r = t.getBoundingClientRect();
  const span = Number(t.dataset.span) || 100;
  addStop(
    host,
    Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1))) * span,
  );
}
