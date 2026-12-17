import { SPLITTER_LINKS } from './splitter-constants.js';
import { asSplitter, getSplitterHost } from './splitter-host.js';
import type { WarSplitterCause } from './splitter-types.js';
import type { SplitterHost } from './splitter-host.js';
import type { WarSplitter } from './war-splitter.js';

/** Executes collapse for WarSplitter. */
export function collapse(host: SplitterHost, key: number, cause: WarSplitterCause = 'api'): boolean {
  if (host.collapsed.has(key) || !host.items[key]) return false;
  host.checkpoint();

  const done = host.setLayout({ collapsed: [...host.collapsed, key] }, cause);
  if (done) host.announceCollapse(key, true);
  return done;
}

/** Executes expand for WarSplitter. */
export function expand(host: SplitterHost, key: number, cause: WarSplitterCause = 'api'): boolean {
  if (!host.collapsed.has(key) && !host.auto.has(key)) return false;
  host.checkpoint();
  host.auto.delete(key);

  const done = host.setLayout(
    { collapsed: [...host.collapsed].filter((other) => other !== key) },
    cause,
  );
  if (done) host.announceCollapse(key, false);
  return done;
}

/** Executes toggle for WarSplitter. */
export function toggle(host: SplitterHost, key: number, cause: WarSplitterCause = 'api'): boolean {
  return host.collapsed.has(key) || host.auto.has(key)
    ? host.expand(key, cause)
    : host.collapse(key, cause);
}

/** Executes announceCollapse for WarSplitter. */
export function announceCollapse(host: SplitterHost, key: number, collapsed: boolean): void {
  host.count('collapse');
  host.send('collapse', { pane: key, collapsed });
  host.speak(
    host.text(collapsed ? 'splitterCollapsed' : 'splitterExpanded', {
      name: host.paneName(key),
    }),
  );
}

/** Executes close for WarSplitter. */
export function close(host: SplitterHost, key: number): boolean {
  if (host.closed.has(key) || !host.items[key]) return false;
  host.checkpoint();
  const done = host.setLayout({ hidden: [...host.closed, key] });
  if (done) host.send('close', { pane: key, closed: true });
  return done;
}

/** Executes reopen for WarSplitter. */
export function reopen(host: SplitterHost, key: number): boolean {
  if (!host.closed.has(key)) return false;
  host.checkpoint();
  const done = host.setLayout({
    hidden: [...host.closed].filter((other) => other !== key),
  });
  if (done) host.send('close', { pane: key, closed: false });
  return done;
}

/** Executes maximize for WarSplitter. */
export function maximize(host: SplitterHost, key: number): void {
  host.maximized = key;
  host.send('layout-change', { layout: host.getLayout(), cause: 'api' });
  host.requestUpdate();
}

/** Executes unmaximize for WarSplitter. */
export function unmaximize(host: SplitterHost): void {
  host.maximized = -1;
  host.requestUpdate();
}

/** Executes movePane for WarSplitter. */
export function movePane(host: SplitterHost, from: number, to: number): boolean {
  if (from === to || host.order[from] === undefined) return false;
  host.checkpoint();
  const order = [...host.order];
  const [key] = order.splice(from, 1);
  order.splice(Math.max(0, Math.min(order.length, to)), 0, key!);
  const done = host.setLayout({ order });
  if (done) host.send('reorder', { from, to, order });
  return done;
}

/** Executes checkpoint for WarSplitter. */
export function checkpoint(host: SplitterHost): void {
  host.undoStack.push(host.getLayout());
  if (host.undoStack.length > 50) host.undoStack.shift();
  host.redoStack = [];
}

/** Computes canUndo for WarSplitter. */
export function canUndo(host: SplitterHost): boolean {
  return host.undoStack.length > 0;
}

/** Computes canRedo for WarSplitter. */
export function canRedo(host: SplitterHost): boolean {
  return host.redoStack.length > 0;
}

/** Executes undo for WarSplitter. */
export function undo(host: SplitterHost): boolean {
  const layout = host.undoStack.pop();
  if (!layout) return false;
  host.redoStack.push(host.getLayout());
  return host.setLayout(layout, 'undo');
}

/** Executes redo for WarSplitter. */
export function redo(host: SplitterHost): boolean {
  const layout = host.redoStack.pop();
  if (!layout) return false;
  host.undoStack.push(host.getLayout());
  return host.setLayout(layout, 'undo');
}

/** Executes focusPane for WarSplitter. */
export function focusPane(host: SplitterHost, key: number): void {
  host.renderRoot
    .querySelector<HTMLElement>(`.pane[data-key="${key}"] .body`)
    ?.focus();
}

/** Executes toggleDrawer for WarSplitter. */
export function toggleDrawer(host: SplitterHost, open = !host.drawerOpen): void {
  host.drawerOpen = open;
  host.requestUpdate();
  void host.updateComplete.then(() => {
    if (open) host.focusPane(0);
  });
}

/** Executes clearSaved for WarSplitter. */
export function clearSaved(host: SplitterHost): void {
  host.store(null);
}

/** Executes persist for WarSplitter. */
export function persist(host: SplitterHost): void {
  host.store(host.getLayout());
}

/** Executes share for WarSplitter. */
export function share(host: SplitterHost, cause: WarSplitterCause): void {
  if (!host.link || cause === 'link') return;
  for (const other of SPLITTER_LINKS.get(host.link) ?? [])
    if (other !== asSplitter(host)) getSplitterHost(other).write(host.getLayout());
}

/** Executes paneName for WarSplitter. */
export function paneName(host: SplitterHost, key: number): string {
  return (
    host.items[key]?.data.title ||
    host.text('splitterPane', { index: key + 1 })
  );
}

/** Executes asText for WarSplitter. */
export function asText(host: SplitterHost): string[] {
  const total = host.total || 1;
  return host.shown.map((item, i) =>
    host.text('splitterPaneSize', {
      name: host.paneName(item.key),
      size: host.format(Math.round(host.pixels[i] ?? 0)),
      percent: host.format(Math.round(((host.pixels[i] ?? 0) / total) * 100)),
    }),
  );
}

/** Computes defaultKeys for WarSplitter. */
export function defaultKeys(host: SplitterHost): Record<string, string> {
  return {
    ArrowLeft: host.text('splitterKeyShrink'),
    ArrowRight: host.text('splitterKeyGrow'),
    Shift: host.text('splitterKeyBig'),
    Home: host.text('splitterKeyMin'),
    End: host.text('splitterKeyMax'),
    Enter: host.text('splitterKeyToggle'),
    Escape: host.text('splitterKeyCancel'),
    F6: host.text('splitterKeyNext'),
  };
}
