import { type Host, gate, drags, priv, rec, type Rec, num, clamp } from './war-color-picker-pointer-internals.js';
import { held, emit, matrixOf, mapPoint, resend } from './war-color-picker-pointer-input.js';

export function move(h: Host, e: PointerEvent): void {
  if (gate.busy) return;
  const d = drags.get(h);
  const g = priv(h).gesture;
  if (!d || !g || e.pointerId !== d.id) return;
  const r = rec(h);
  if (r.capturePointer === false && !e.composedPath().includes(h)) {
    e.stopImmediatePropagation();
    return;
  }
  const f = held(r.fineAdjustModifier, e as unknown as Rec)
    ? num(r.fineAdjustFactor, 0.1)
    : held(r.coarseAdjustModifier, e as unknown as Rec)
      ? num(r.coarseAdjustFactor, 4)
      : 1;
  const box = g.target.getBoundingClientRect();
  const dx = e.clientX - d.lx,
    dy = e.clientY - d.ly;
  d.lx = e.clientX;
  d.ly = e.clientY;
  let vx = d.vx + dx * f,
    vy = d.vy + dy * f;
  if (f !== 1) {
    vx = clamp(vx, box.left, box.right);
    vy = clamp(vy, box.top, box.bottom);
  }
  d.vx = vx;
  d.vy = vy;
  if (e.type === 'pointermove') emit(h, 'dragMove', d);
  let [x, y] = [vx, vy];
  if (r.transformAware !== false && matrixOf(g.target)) {
    [x, y] = mapPoint(g.target, vx, vy);
  }
  if (r.updateScheduling === 'raf' && e.type === 'pointermove') {
    e.stopImmediatePropagation();
    schedule(h, e, x, y);
    return;
  }
  if (x !== e.clientX || y !== e.clientY) {
    e.stopImmediatePropagation();
    resend(h.ownerDocument, e, x, y);
  }
}

interface Queued {
  e: PointerEvent;
  x: number;
  y: number;
}

export const queued = new WeakMap<object, Queued>();

export const frames = new WeakMap<object, number>();

const counts = new WeakMap<object, { events: number; frames: number }>();

export const tally = (h: Host) => {
  let c = counts.get(h);
  if (!c) counts.set(h, (c = { events: 0, frames: 0 }));
  return c;
};

function schedule(h: Host, e: PointerEvent, x: number, y: number): void {
  tally(h).events++;
  queued.set(h, { e, x, y });
  const win = h.ownerDocument.defaultView;
  if (frames.has(h) || !win) return;
  frames.set(
    h,
    win.requestAnimationFrame(() => flush(h, true)),
  );
}

function flush(h: Host, frame: boolean): void {
  const handle = frames.get(h);
  if (handle !== undefined && !frame)
    h.ownerDocument.defaultView?.cancelAnimationFrame(handle);
  frames.delete(h);
  const q = queued.get(h);
  queued.delete(h);
  if (!q || !drags.has(h)) return;
  tally(h).frames++;
  let { x, y } = q;
  if (rec(h).usePointerCoalescing === true) {
    const list = q.e.getCoalescedEvents?.() ?? [];
    const last = list[list.length - 1];
    if (last && x === q.e.clientX && y === q.e.clientY) {
      x = last.clientX;
      y = last.clientY;
    }
  }
  resend(h.ownerDocument, q.e, x, y);
}

export const geo = new WeakMap<
  object,
  { reads: number; drop(): void; clear(): void }
>();

export const lastReads = new WeakMap<object, number>();

export function cacheGeometry(h: Host, el: HTMLElement): void {
  const own = Object.getOwnPropertyDescriptor(el, 'getBoundingClientRect');
  const real = el.getBoundingClientRect.bind(el);
  let rect: DOMRect | undefined;
  const st = {
    reads: 0,
    clear: () => (rect = undefined),
    drop: () => {
      if (own) Object.defineProperty(el, 'getBoundingClientRect', own);
      else delete (el as Partial<HTMLElement>).getBoundingClientRect;
      doc.removeEventListener('scroll', st.clear, true);
      win?.removeEventListener('resize', st.clear);
      lastReads.set(h, st.reads);
    },
  };
  const doc = h.ownerDocument,
    win = doc.defaultView;
  el.getBoundingClientRect = () => {
    if (!rect) {
      rect = real();
      st.reads++;
    }
    return rect;
  };
  doc.addEventListener('scroll', st.clear, true);
  win?.addEventListener('resize', st.clear);
  geo.set(h, st);
}

export function up(h: Host, e: PointerEvent): void {
  if (gate.busy) return;
  const d = drags.get(h);
  if (!d || e.pointerId !== d.id) return;
  flush(h, false);
  move(h, e);
  drags.delete(h);
  geo.get(h)?.drop();
  geo.delete(h);
  h.removeAttribute('data-war-dragging');
  const p = priv(h);
  queueMicrotask(() => {
    emit(h, 'dragEnd', d);
    if (!p.formatOptions?.valueType || p.formatOptions.valueType === 'string')
      emit(h, 'valueCommit', d, { value: p.currentValue });
  });
}

export function cancel(h: Host, reason: string): void {
  const d = drags.get(h);
  if (!d) return;
  drags.delete(h);
  queued.delete(h);
  geo.get(h)?.drop();
  geo.delete(h);
  h.removeAttribute('data-war-dragging');
  if (reason === 'escape' && rec(h).revertOnCancel === false) {
    const g = priv(h).gesture;
    if (g) {
      resend(
        h.ownerDocument,
        new PointerEvent('pointerup', { pointerId: g.pointerId }),
        d.vx,
        d.vy,
      );
      emit(h, 'dragEnd', d);
      return;
    }
  }
  if (reason === 'escape') priv(h).cancelGesture();
  emit(h, 'dragCancel', d, { reason });
}
