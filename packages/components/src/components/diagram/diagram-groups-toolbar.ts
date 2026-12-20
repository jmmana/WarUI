import type { DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import type { DiagramThemeName } from '@warlockcode/warui-core/diagram/theme';
import { diagramModelToScreen,diagramScreenToModel } from '@warlockcode/warui-core/diagram/viewport';
import type { DiagramHost } from './diagram-host.js';
import { commitSelection } from './diagram-connector-selection.js';
import { groupLayout } from './diagram-options-layout.js';

/** Executes collapseGroup for WarDiagram. */
export function getCollapseGroup(host: DiagramHost, id: string): void {
  const node = host.model.getNode(id);
  if (!node?.isGroup || node.collapsed) return;
  host.model.updateNode(id, { collapsed: true });
  const { hidden } = groupLayout(host);
  if (host.selectedIds.some((s) => hidden.has(s)))
    commitSelection(host, 
      [...host.selectedIds.filter((s) => !hidden.has(s)), id],
      host.selectedConnectorIds,
      'api',
    );
  if (host.focusedId && hidden.has(host.focusedId)) host.focusedId = id;
  host.requestUpdate();
  host.emit('group-collapse', { id });
}

/** Executes expandGroup for WarDiagram. */
export function expandGroup(host: DiagramHost, id: string): void {
  const node = host.model.getNode(id);
  if (!node?.isGroup || !node.collapsed) return;
  host.model.updateNode(id, { collapsed: false });
  host.requestUpdate();
  host.emit('group-expand', { id });
}

/** Executes toggleGroup for WarDiagram. */
export function toggleGroup(host: DiagramHost, id: string): void {
  if (host.model.getNode(id)?.collapsed) host.expandGroup(id);
  else host.collapseGroup(id);
}

/** Executes collapseAllGroups for WarDiagram. */
export function collapseAllGroups(host: DiagramHost): void {
  for (const n of host.model.nodes) if (n.isGroup) host.collapseGroup(n.id);
}

/** Executes expandAllGroups for WarDiagram. */
export function expandAllGroups(host: DiagramHost): void {
  for (const n of host.model.nodes) if (n.isGroup) host.expandGroup(n.id);
}

/** Executes clientToModel for WarDiagram. */
export function clientToModel(host: DiagramHost, point: DiagramPoint): DiagramPoint | null {
  const surface = host.shadowRoot?.querySelector('svg');
  if (!surface) return null;
  const bounds = surface.getBoundingClientRect();
  return diagramScreenToModel(host.viewport, {
    x: point.x - bounds.left,
    y: point.y - bounds.top,
  });
}

/** Executes modelToClient for WarDiagram. */
export function modelToClient(host: DiagramHost, point: DiagramPoint): DiagramPoint | null {
  const surface = host.shadowRoot?.querySelector('svg');
  if (!surface) return null;
  const bounds = surface.getBoundingClientRect();
  const screen = diagramModelToScreen(host.viewport, point);
  return { x: screen.x + bounds.left, y: screen.y + bounds.top };
}

/** Executes setTheme for WarDiagram. */
export function setTheme(host: DiagramHost, theme: string): void {
  host.theme = theme as DiagramThemeName;
}

/** Executes getToken for WarDiagram. */
export function getToken(host: DiagramHost, name: string): string {
  return getComputedStyle(host)
    .getPropertyValue(`--war-diagram-${name.replace(/^--war-diagram-/, '')}`)
    .trim();
}

/** Executes toolbarControls for WarDiagram. */
export function toolbarControls(host: DiagramHost): HTMLElement[] {
  return [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>(
      '.toolbar button:not([disabled]), .toolbar select, .toolbar input',
    ) ?? []),
  ];
}

/** Executes syncToolbarStops for WarDiagram. */
export function syncToolbarStops(host: DiagramHost): void {
  const controls = toolbarControls(host);
  controls.forEach((c, i) =>
    c.setAttribute('tabindex', i === Math.min(host.toolbarStop, controls.length - 1) ? '0' : '-1'),
  );
}

/** Handles onToolbarFocusIn callback for WarDiagram. */
export function handleToolbarFocusIn(host: DiagramHost, event: FocusEvent): void {
  if (!host.a11yEnabled) return;
  const controls = toolbarControls(host);
  const at = controls.indexOf(event.target as HTMLElement);
  if (at >= 0 && at !== host.toolbarStop) {
    host.toolbarStop = at;
    syncToolbarStops(host);
  }
}

/** Handles onToolbarKeyDown callback for WarDiagram. */
export function handleToolbarKeyDown(host: DiagramHost, event: KeyboardEvent): void {
  if (!host.a11yEnabled) return;
  const target = event.target as HTMLElement;
  if (target.tagName === 'INPUT' || target.tagName === 'SELECT') return;
  const controls = toolbarControls(host);
  const at = controls.indexOf(target);
  if (at < 0) return;
  let next = at;
  if (event.key === 'ArrowRight') next = (at + 1) % controls.length;
  else if (event.key === 'ArrowLeft') next = (at - 1 + controls.length) % controls.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = controls.length - 1;
  else return;
  event.preventDefault();
  event.stopPropagation();
  controls[next]!.focus();
}

/** Computes focusedItem for WarDiagram. */
export function focusedItem(host: DiagramHost): string | undefined {
  return host.lastFocusedItem;
}

/** Executes entryItem for WarDiagram. */
export function entryItem(host: DiagramHost): string | undefined {
  const nodes = host.model.nodes;
  const exists = (id: string | undefined) =>
    id !== undefined &&
    (host.model.getNode(id) !== undefined || host.getConnector(id) !== undefined);
  if (exists(host.rovingId)) return host.rovingId;
  const entry = host.a11yEntryNode;
  if (entry === 'last-focused' && exists(host.lastFocusedItem))
    return host.lastFocusedItem;
  if (entry !== 'first' && entry !== 'last-focused' && exists(entry))
    return entry;
  const ordered = [...nodes].sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
  return ordered[0]?.id;
}

/** Executes tabStop for WarDiagram. */
export function tabStop(host: DiagramHost, id: string): string {
  if (!host.a11yEnabled) return '0';
  return host.entryNow === id ? '0' : '-1';
}

/** Executes focusItem for WarDiagram. */
export function focusItem(host: DiagramHost, id: string | undefined, options?: FocusOptions): void {
  if (!id) {
    host.shadowRoot?.querySelector<HTMLElement>('svg[part="surface"]')?.focus(options);
    return;
  }
  host.rovingId = id;
  const target = host.model.getNode(id) ?? host.getConnector(id);
  if (target && 'x' in target) host.ensureVisible(id, 24);
  void host.updateComplete.then(() => {
    host.shadowRoot
      ?.querySelector<HTMLElement>(
        `[data-node-id="${CSS.escape(id)}"],[data-connector-id="${CSS.escape(id)}"]`,
      )
      ?.focus(options);
  });
}

/** Handles onFrameFocusIn callback for WarDiagram. */
export function onFrameFocusIn(host: DiagramHost, event: FocusEvent): void {
  if (!host.a11yEnabled) return;
  const el = (event.target as Element | null)?.closest?.(
    '[data-node-id],[data-connector-id]',
  );
  const id = el?.getAttribute('data-node-id') ?? el?.getAttribute('data-connector-id') ?? undefined;
  if (!id || id === host.lastFocusedItem) return;
  const previous = host.lastFocusedItem;
  host.lastFocusedItem = id;
  host.rovingId = id;
  host.emit('focus-change', { previous: previous ?? null, next: id });
}
