import type { WarColorPickerOpenReason } from './types.js';
import { type Veto, type H, open, rec, ov, origin, handled, layers, base } from './war-color-picker-popover-internals.js';

function veto(event: Event): Veto {
  const v: Veto = {
    event,
    defaultPrevented: false,
    preventDefault() {
      v.defaultPrevented = true;
    },
  };
  return v;
}

function decide(h: H, decision: string, event: Event): void {
  h.event('interactOutside', { decision, type: event.type });
}

function covered(h: H, path: EventTarget[]): boolean {
  const i = open().indexOf(h);
  return (
    i >= 0 &&
    open()
      .slice(i + 1)
      .some((l) => path.includes(l))
  );
}

function ignored(h: H, path: EventTarget[]): boolean {
  const sel = rec(h).outsideIgnore;
  const list = Array.isArray(sel) ? sel.join(',') : sel;
  if (typeof list !== 'string' || !list) return false;
  return path.some((n) => n instanceof Element && n.matches(list));
}

function close(h: H, event: Event, reason: WarColorPickerOpenReason): void {
  const r = rec(h);
  const v = veto(event);
  (r.onInteractOutside as ((x: Veto) => void) | undefined)?.(v);
  if (v.defaultPrevented) return decide(h, 'vetoed', event);
  decide(h, 'closed', event);
  ov.requestOpen(h, false, reason);
}

export function outside(h: H, event: PointerEvent): void {
  const path = event.composedPath();
  const inside = path.includes(h) || covered(h, path);
  origin.set(h, inside ? 'inside' : 'outside');
  if (!h.isOpen || inside) return;
  const r = rec(h);
  if (r.closeOnOutsideClick === false)
    return decide(h, 'ignored: disabled', event);
  if (ignored(h, path)) return decide(h, 'ignored: region', event);
  if (r.outsideClickEvent === 'click') return;
  if (event.button > 0 && event.pointerType === 'mouse')
    return decide(h, 'ignored: secondary button', event);
  close(h, event, 'outside');
}

export function clickOutside(h: H, event: MouseEvent): void {
  const r = rec(h);
  if (!h.isOpen || r.outsideClickEvent !== 'click') return;
  const path = event.composedPath();
  const from = origin.get(h);
  origin.delete(h);
  if (from === 'inside') return decide(h, 'ignored: originated inside', event);
  if (path.includes(h) || covered(h, path) || ignored(h, path)) return;
  if (r.closeOnOutsideClick === false) return;
  close(h, event, 'outside');
}

export function escape(h: H, event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !h.isOpen || handled.has(event)) return;
  if (event.isComposing) return;
  const list = open();
  const top = list[list.length - 1] ?? h;
  const path = event.composedPath();
  if (!path.includes(h) && !path.includes(top)) return;
  handled.add(event);
  const r = rec(top);
  if (r.closeOnEscape === false) return;
  const v = veto(event);
  (r.onEscapeKeyDown as ((x: Veto) => void) | undefined)?.(v);
  if (v.defaultPrevented) return;
  event.preventDefault();
  ov.requestOpen(top, false, 'escape');
}

function chain(h: H): Set<object> {
  const set = new Set<object>();
  let n = rec(h).layerParent as object | undefined;
  while (n && !set.has(n)) {
    set.add(n);
    n = rec(n).layerParent as object | undefined;
  }
  return set;
}

export function requestOpen(h: H, open: boolean, reason: WarColorPickerOpenReason) {
  if (open && !h.isOpen && rec(h).exclusiveOpen !== false) {
    const keep = chain(h);
    for (const other of [...layers])
      if (other !== h && !keep.has(other))
        base.requestOpen(other, false, 'programmatic');
  }
  if (!open && h.isOpen) {
    const i = layers.indexOf(h);
    if (i >= 0)
      for (const child of layers.splice(i + 1).reverse())
        base.requestOpen(child, false, 'programmatic');
  }
  base.requestOpen(h, open, reason);
}
