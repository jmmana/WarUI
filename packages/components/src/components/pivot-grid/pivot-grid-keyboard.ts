import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

/** Executes resizeKey for WarPivotGrid. */
export function handleResizeKey(host: PivotGridHost, e: KeyboardEvent, keys: string[]): void {
  const step = e.shiftKey ? 50 : 10;
  const key = keys[keys.length - 1] as string;
  if (e.key === 'Enter') {
    e.preventDefault();
    host.autoSizeColumn(key);
    return;
  }
  const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!dir) return;
  e.preventDefault();
  const sign = host.direction === 'rtl' ? -1 : 1;
  const old = host.widthOf(key) ?? 120;
  host.changeWidth(key, old + dir * sign * step, old);
  host.emit('column-resize-end', {
    columnKey: key,
    oldWidth: old,
    newWidth: host.widthOf(key) ?? old,
  });
}

/** Handles onHistoryKey callback for WarPivotGrid. */
export function handleHistoryKey(host: PivotGridHost, e: KeyboardEvent): void {
  if (
    !host.stateOptions?.history?.enabled ||
    host.stateOptions.history.shortcuts === false
  )
    return;
  if (!(e.ctrlKey || e.metaKey)) return;
  const t = e.composedPath()[0] as HTMLElement | undefined;
  if (
    t &&
    (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)
  )
    return;
  const k = e.key.toLowerCase();
  if (k === 'z' && !e.shiftKey) {
    if (host.undo()) e.preventDefault();
  } else if ((k === 'z' && e.shiftKey) || k === 'y') {
    if (host.redo()) e.preventDefault();
  }
}

/** Handles onHostKey callback for WarPivotGrid. */
export function handleHostKey(host: PivotGridHost, event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    host.layoutController.cancelDrag();
    host.levelMenu = undefined;
  }
  const shortcut = host.a11y?.describeLayoutShortcut ?? 'Alt+L';
  const [mod, key] = shortcut.includes('+')
    ? shortcut.split('+')
    : ['', shortcut];
  if (
    event.key.toLowerCase() === key?.toLowerCase() &&
    (!mod || event[`${mod.toLowerCase()}Key` as 'altKey'])
  ) {
    event.preventDefault();
    host.layoutController.announce(host.describeLayout());
  }
}

/** Executes getShortcuts for WarPivotGrid. */
export function getShortcuts(host: PivotGridHost): Record< string, { action: string; key: string; area: string }[] > {
  return host.a11yCtl.shortcuts.grouped();
}

/** Executes remapShortcut for WarPivotGrid. */
export function handleRemapShortcut(host: PivotGridHost, action: string, key: string): string | undefined {
  const err = host.a11yCtl.shortcuts.remap(action, key);
  if (err) host.a11yCtl.announce(err, 'assertive');
  else host.emit('shortcut-remapped', { action, key });
  return err;
}

/** Executes onGridKey for WarPivotGrid. */
export function handleGridKey(host: PivotGridHost, e: KeyboardEvent): void {
  if (host.a11yCtl.onKey(e)) return;
  if (e.key === 'Escape') {
    host.closeContextMenu();
    host.feature<typeof import('./features/tooltip.js')>('tooltip')?.clear(
      host as unknown as WarPivotGrid,
    );
    return;
  }
  if ((host.selection?.mode ?? 'none') === 'none' || !host.drawn.length)
    return;
  const dir: Record<string, [number, number]> = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
  };
  if (host.rowVirtualization && host.handleVirtualKey(e)) return;
  const mv = dir[e.key];
  if (
    e.key === 'c' &&
    (e.ctrlKey || e.metaKey) &&
    host.clipboard?.enabled !== false &&
    host.ranges.length
  ) {
    void host.copySelection();
    return;
  }
  if (!mv) return;
  const from = host.active ?? { r: 0, c: 0 };
  const r = Math.max(0, Math.min(host.drawn.length - 1, from.r + mv[0]));
  const c = Math.max(
    0,
    Math.min((host.drawn[r]?.length ?? 1) - 1, from.c + mv[1]),
  );
  e.preventDefault();
  host.selectCell(r, c, e.shiftKey, false);
}
