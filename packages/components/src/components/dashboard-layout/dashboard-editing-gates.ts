/** The permissions and defaults, put in front of the element's own rules. */
import type { DashboardItem } from './dashboard-layout-types.js';
import type { DashboardEditingOptions, Mode } from './dashboard-editing-types.js';
import type { DashboardPermissionContext } from './dashboard-permissions.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

/** The members of the element these rules stand in front of. */
export interface Internals {
  editable: boolean;
  nearestFree?: boolean;
  canDrag(item: DashboardItem): boolean;
  canResize(item: DashboardItem): boolean;
  setMode(mode: Mode): boolean;
  getPanel(id: string): DashboardItem | null;
  moveItem(id: string, x: number, y: number): boolean;
  resizeItem(id: string, w: number, h: number): boolean;
  toggleLock(id: string): void;
  requestUpdate(): void;
}

/** What the gates ask of the rules. */
export interface DashboardGateRules {
  isPermitted(
    action: DashboardPermissionContext['action'],
    panel: DashboardItem,
  ): boolean;
  emitDenied(action: string, id?: string): void;
  handleSetMode(mode: Mode): boolean;
  setPanelLock(id: string, flags: { locked: boolean }): boolean;
}

/** Refuses the calls a permission denies, and says so. */
function applyApiGates(
  host: WarDashboardLayout,
  rules: DashboardGateRules,
): void {
  const inner = host as unknown as Internals;
  const base = Object.getPrototypeOf(host) as Internals;
  const gate = (action: 'move' | 'resize', id: string): boolean => {
    const panel = inner.getPanel(id);
    if (!panel || rules.isPermitted(action, panel)) return true;
    rules.emitDenied(action, id);
    return false;
  };
  inner.moveItem = (id, x, y) =>
    gate('move', id) && base.moveItem.call(host, id, x, y);
  inner.resizeItem = (id, w, h) =>
    gate('resize', id) && base.resizeItem.call(host, id, w, h);
  // One path for every lock change, so the event always says what it was.
  inner.toggleLock = (id) => {
    rules.setPanelLock(id, { locked: !inner.getPanel(id)?.locked });
  };
}

/** Puts the gates on the element; deleting the members takes them off. */
export function applyGates(
  host: WarDashboardLayout,
  defaults: NonNullable<DashboardEditingOptions['defaults']>,
  rules: DashboardGateRules,
): void {
  const inner = host as unknown as Internals;
  const base = Object.getPrototypeOf(host) as Internals;
  const { draggable, resizable } = defaults;
  inner.canDrag = (item) =>
    base.canDrag.call(host, {
      ...item,
      draggable: item.draggable ?? draggable,
    }) && rules.isPermitted('move', item);
  inner.canResize = (item) =>
    base.canResize.call(host, {
      ...item,
      resizable: item.resizable ?? resizable,
    }) && rules.isPermitted('resize', item);
  inner.setMode = (mode) => rules.handleSetMode(mode);
  applyApiGates(host, rules);
}
