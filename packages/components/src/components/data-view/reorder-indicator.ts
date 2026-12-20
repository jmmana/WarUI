import { render, nothing } from 'lit';
import { dataViewFeatures } from './features.js';
import { type ReorderHost, type Target, rowEl, rowsOf, indexOf, fire, itemLabel, type Gesture, gestures, resolveDrop, moveItem } from './reorder-hit-test.js';

function indicatorOf(host: ReorderHost): HTMLElement | null {
  const root = host.shadowRoot;
  if (!root) return null;
  let el = root.querySelector<HTMLElement>('[part="drop-indicator"]');
  if (!el) {
    el = document.createElement('div');
    el.setAttribute('part', 'drop-indicator');
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('position', 'fixed');
    el.style.setProperty('pointer-events', 'none');
    root.append(el);
  }
  return el;
}


export function mark(
  host: ReorderHost,
  target?: Target,
  previous?: Target,
): void {
  host.removeAttribute('data-drop');
  for (const el of host.shadowRoot?.querySelectorAll('[data-drop]') ?? [])
    el.removeAttribute('data-drop');
  const el = host.shadowRoot?.querySelector<HTMLElement>(
    '[part="drop-indicator"]',
  );
  if (!target) {
    el?.remove();
    return;
  }
  computeRow(host, target, previous);
}


/** Computes row for mark. */
function computeRow(host: ReorderHost, target: Target, previous: Target | undefined) {
  const row = rowEl(host, target.key);
  if (!row && target.allowed) host.setAttribute('data-drop', 'end');
  row?.setAttribute('data-drop', target.allowed ? target.position : 'invalid');
  const indicator = indicatorOf(host);
  if (indicator && row) {
    computeBox(row, host, indicator, target);
    const item = rowsOf(host)[indexOf(host, target.key)]!;
    const custom = host.reorderOptions?.dropIndicatorTemplate;
    render(
      custom
        ? custom({
          targetItem: item,
          position: target.position,
          allowed: target.allowed,
        })
        : nothing,
      indicator
    );
  }
  if (!previous ||
    previous.key !== target.key ||
    previous.position !== target.position) {
    const item = rowsOf(host)[indexOf(host, target.key)];
    fire(host, 'drag-over', {
      targetItem: item,
      position: target.position,
      allowed: target.allowed,
      reason: target.reason,
      dropEffect: host.reorderOptions?.dropEffect ?? 'move',
    });
    host.announcement = target.allowed
      ? `drop ${target.position} ${itemLabel(item, target.key)}`
      : `drop not allowed here${target.reason ? `: ${target.reason}` : ''}`;
  }
}

/** Computes box for mark. */
function computeBox(row: HTMLElement, host: ReorderHost, indicator: HTMLElement, target: Target) {
  const box = row.getBoundingClientRect();
  const grid = host.layout === 'grid';
  const style = host.reorderOptions?.dropIndicator ?? 'line';
  indicator.setAttribute('data-style', style);
  if (target.reason) indicator.setAttribute('title', target.reason);
  else indicator.removeAttribute('title');
  indicator.setAttribute(
    'data-state',
    target.allowed ? 'allowed' : 'not-allowed'
  );
  indicator.setAttribute(
    'data-orientation',
    grid ? 'vertical' : 'horizontal'
  );
  const set = (name: string, value: string): void => indicator.style.setProperty(name, value);
  for (const name of ['border', 'width', 'height']) set(name, '');
  const px = (n: number): string => `${n}px`;
  if (target.position === 'inside') {
    set('left', px(box.left));
    set('top', px(box.top));
    set('width', px(box.width));
    set('height', px(box.height));
    set('border', '2px solid');
  } else if (style === 'line' || style === 'ghost-gap') {
    const after = target.position === 'after';
    if (grid) {
      set('left', px(after ? box.left + box.width : box.left));
      set('top', px(box.top));
      set('height', px(box.height));
      set('border-inline-start', '2px solid');
    } else {
      set('left', px(box.left));
      set('top', px(after ? box.top + box.height : box.top));
      set('width', px(box.width));
      set('border-block-start', '2px solid');
    }
  } else {
    set('left', px(box.left));
    set('top', px(box.top));
    set('width', px(box.width));
    set('height', px(box.height));
    set('border', '2px dashed');
  }
}

function freshVerdict(
  host: ReorderHost,
  gesture: Gesture,
  target: Target,
): boolean {
  const verdict = dataViewFeatures.evalDrop?.(
    host,
    gesture.keys,
    target.key,
    target.position,
    true,
  );
  return !verdict || verdict.allowed;
}


export function finish(host: ReorderHost, drop: boolean): void {
  const gesture = gestures.get(host);
  if (!gesture) return;
  gestures.delete(host);
  clearTimeout(gesture.timer);
  host.style.removeProperty('user-select');
  dataViewFeatures.autoScrollStop?.(host);
  dataViewFeatures.hideDragPreview?.(host);
  rowEl(host, gesture.key)?.removeAttribute('data-dragging');
  mark(host);
  const over = gesture.targetHost;
  if (over && over !== host) {
    mark(over);
    over.removeAttribute('data-drop-effect');
  }
  if (!gesture.dragging) {
    dataViewFeatures.zonesClear?.(host);
    return;
  }
  const zoneId = drop
    ? dataViewFeatures.zoneDrop?.(host, gesture.keys)
    : undefined;
  const dropped = computeDropped(host, drop, gesture, zoneId, over);
  host.announcement = dropped ? 'Item moved' : 'Drag cancelled';
}

/** Computes dropped for finish. */
function computeDropped(host: ReorderHost, drop: boolean, gesture: Gesture, zoneId: string | undefined, over: ReorderHost | undefined) {
  dataViewFeatures.zonesClear?.(host);
  if (!drop) fire(host, 'drag-cancel', { key: gesture.key });
  let dropped = false;
  const target = gesture.target;
  if (zoneId !== undefined) dropped = true;
  else if (drop && over && over !== host && target?.allowed) {
    dropped =
      dataViewFeatures.transferDrop?.(
        host,
        over,
        gesture.keys,
        target,
        !!gesture.copy
      ) ?? false;
  } else if (drop && target?.allowed && freshVerdict(host, gesture, target)) {
    const detail = resolveDrop(host, gesture.key, target.key, target.position);
    if (detail &&
      host.reorderOptions?.beforeItemDrop?.(detail) !== false &&
      fire(host, 'before-item-drop', detail, true)) {
      if (target.position === 'inside') {
        fire(host, 'item-drop-inside', detail);
        dropped = true;
      } else if (gesture.keys.length > 1)
        dropped =
          dataViewFeatures.moveItems?.(
            host as never,
            gesture.keys,
            target.key,
            target.position
          ) ?? false;
      else dropped = moveItem(host, gesture.key, detail.toIndex);
    }
  }
  const swallow = (event: Event): void => event.stopPropagation();
  host.addEventListener('click', swallow, { capture: true, once: true });
  setTimeout(() => host.removeEventListener('click', swallow, true), 0);
  fire(host, 'drag-end', {
    key: gesture.key,
    dropped,
    dropEffect: dropped ? (gesture.copy ? 'copy' : 'move') : 'none',
    target: zoneId ?? (over && over !== host ? over : undefined),
  });
  return dropped;
}
