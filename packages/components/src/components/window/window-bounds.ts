import { contain, resolveLength, type WarWindowBounds, type WarWindowLimits, type WarWindowSize } from './window-geometry.js';
import { readStored, windows, windowStorage } from './window-manager.js';
import type { WarWindowCause, WarWindowBoundsDetail, WarWindowChangeRequestDetail } from './window-types.js';
import type { WindowHost } from './window-host.js';
import type { WarWindow } from './war-window.js';

/** Executes area for WarWindow. */
export function area(host: WindowHost): WarWindowSize {
  const parent = host.boundary === 'parent' ? host.parentElement : null;
  const view = host.ownerDocument.defaultView;
  return {
    width: parent?.clientWidth || view?.innerWidth || 1024,
    height: parent?.clientHeight || view?.innerHeight || 768,
  };
}

/** Executes limits for WarWindow. */
export function limits(host: WindowHost): WarWindowLimits {
  return {
    minWidth: host.minWidth,
    minHeight: host.minHeight,
    maxWidth: host.maxWidth,
    maxHeight: host.maxHeight,
  };
}

/** Executes origin for WarWindow. */
export function origin(host: WindowHost): { x: number; y: number } {
  const parent = host.boundary === 'parent' ? host.parentElement : null;
  const rect = parent?.getBoundingClientRect();
  return { x: rect?.left ?? 0, y: rect?.top ?? 0 };
}

/** Executes initialBounds for WarWindow. */
export function initialBounds(host: WindowHost): WarWindowBounds {
  const stored = host.persistKey
    ? readStored<WarWindowBounds>(host.persistKey)
    : null;
  const area = host.area();
  if (stored && Number.isFinite(stored.x + stored.y + stored.width))
    return contain(stored, area, host.limits(), host.keepVisible);
  const width = resolveLength(host.width, area.width, 0, 360);
  const height = resolveLength(host.height, area.height, 0, 240);
  // Unplaced windows cascade so they do not fully cover one another.
  const offset = (windows.getWindows(true).length % 6) * 24;
  return contain(
    {
      x: resolveLength(
        host.x,
        area.width,
        width,
        (area.width - width) / 2 + offset,
      ),
      y: resolveLength(
        host.y,
        area.height,
        height,
        (area.height - height) / 3 + offset,
      ),
      width,
      height,
    },
    area,
    host.limits(),
    host.keepVisible,
  );
}

/** Executes getBounds for WarWindow. */
export function getBounds(host: WindowHost): WarWindowBounds {
  return { ...(host.bounds ?? host.initialBounds()) };
}

/** Executes setBounds for WarWindow. */
export function setBounds(host: WindowHost, next: Partial<WarWindowBounds>, cause: WarWindowCause = 'programmatic',): boolean {
  const current = host.getBounds();
  const wanted = { ...current };
  for (const key of ['x', 'y', 'width', 'height'] as const) {
    const value = next[key];
    if (typeof value === 'number' && Number.isFinite(value))
      wanted[key] = value;
  }
  const result = host.fit(wanted);
  const moved = result.x !== current.x || result.y !== current.y;
  const resized =
    result.width !== current.width || result.height !== current.height;
  if (!moved && !resized) return false;
  if (host.controlled && cause === 'user') {
    host.emit<WarWindowChangeRequestDetail>('change-request', {
      bounds: result,
      cause,
    });
    return false;
  }
  if (host.history && !host.replaying) {
    host.past.push(current);
    if (host.past.length > host.historyLimit) host.past.shift();
    host.future = [];
  }
  host.bounds = result;
  host.applyBounds();
  if (cause === 'user') host.record(moved ? 'move' : 'resize');
  if (host.announceLevel === 'all')
    host.announce(host.describe().split('. ').slice(1, 3).join('. '));
  if (moved) host.emit<WarWindowBoundsDetail>('move', { ...result, cause });
  if (resized)
    host.emit<WarWindowBoundsDetail>('resize', { ...result, cause });
  host.persist();
  return true;
}

/** Executes moveTo for WarWindow. */
export function moveTo(host: WindowHost, x: number, y: number): boolean {
  host.toggleAttribute('data-animating', host.smooth);
  return host.setBounds({ x, y });
}

/** Executes resizeTo for WarWindow. */
export function resizeTo(host: WindowHost, width: number, height: number): boolean {
  return host.setBounds({ width, height });
}

/** Executes applyPreset for WarWindow. */
export function applyPreset(host: WindowHost, name: string): boolean {
  const preset = host.sizePresets[name];
  if (!preset) return false;
  const ratio = host.aspectRatio;
  return host.setBounds({
    width: preset.width,
    height: ratio > 0 ? preset.width / ratio : preset.height,
  });
}

/** Executes resetLayout for WarWindow. */
export function resetLayout(host: WindowHost): void {
  if (host.persistKey) windowStorage()?.removeItem(host.persistKey);
  host.bounds = null;
  const key = host.persistKey;
  host.persistKey = '';
  host.bounds = host.initialBounds();
  host.persistKey = key;
  host.applyBounds();
}

/** Executes fit for WarWindow. */
export function fit(host: WindowHost, bounds: WarWindowBounds): WarWindowBounds {
  const box = host.limitArea;
  if (!box)
    return contain(bounds, host.area(), host.limits(), host.keepVisible);
  const inner = contain(
    { ...bounds, x: bounds.x - box.x, y: bounds.y - box.y },
    box,
    host.limits(),
    host.keepVisible,
  );
  return { ...inner, x: inner.x + box.x, y: inner.y + box.y };
}

/** Executes refit for WarWindow. */
export function refit(host: WindowHost): void {
  if (!host.shown || !host.bounds) return;
  host.applyBounds();
  if (host.dock) return host.layoutDock();
  host.setBounds(host.fit(host.bounds));
  host.applyBounds();
}

/** Executes applyBounds for WarWindow. */
export function applyBounds(host: WindowHost): void {
  const sheet =
    host.sheetBelow > 0 &&
    (host.ownerDocument.defaultView?.innerWidth ?? 0) < host.sheetBelow;
  host.toggleAttribute('data-sheet', sheet);
  const box =
    sheet ||
    host.appliedState === 'maximized' ||
    host.appliedState === 'fullscreen'
      ? { x: 0, y: 0, ...host.area() }
      : host.bounds;
  if (!box) return;
  // `x` counts from the inline start, so right-to-left layouts mirror.
  const rtl = host.rtl;
  host.style.left = rtl ? 'auto' : `${box.x}px`;
  host.style.right = rtl ? `${box.x}px` : 'auto';
  host.style.top = `${box.y}px`;
  host.style.width = `${box.width}px`;
  host.style.height = host.collapsed ? 'auto' : `${box.height}px`;
  host.toggleAttribute('data-narrow', box.width < 240);
}

/** Executes layoutDock for WarWindow. */
export function layoutDock(host: WindowHost): void {
  const docked = windows
    .getWindows(true)
    .filter(
      (window) =>
        window.dock === host.dock &&
        window.parentElement === host.parentElement,
    );
  const area = host.area();
  let used = 8;
  for (const window of docked) {
    const box = window.getBounds();
    window.style.left = `${
      window.dock === 'start' ? used : area.width - used - box.width
    }px`;
    window.style.top = '';
    window.style.bottom = '0';
    used += box.width + 8;
  }
}
