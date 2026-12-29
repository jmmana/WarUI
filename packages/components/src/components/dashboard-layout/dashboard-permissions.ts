import { devWarn } from '../../base/dev-warn.js';
import type { DashboardItem } from './dashboard-layout-types.js';

/** What a permission hook is asked about. */
export interface DashboardPermissionContext {
  action: 'enterEdit' | 'move' | 'resize' | 'lock' | 'remove';
  /** The panel, for the actions on one. */
  panel?: DashboardItem;
  /** What the `context` option returns: a role, a user, anything. */
  context: unknown;
}

type Hook = (ask: DashboardPermissionContext) => boolean;

/**
 * Who may do what. A hook allows only by returning true; one that throws denies.
 * These hide and refuse things in the page: a server must enforce permissions.
 */
export interface DashboardPermissions {
  /** May return a promise; the others are asked while a pointer waits. */
  canEdit?: (ask: DashboardPermissionContext) => boolean | Promise<boolean>;
  canMovePanel?: Hook;
  canResizePanel?: Hook;
  canLockPanel?: Hook;
  canRemovePanel?: Hook;
}

const HOOKS = {
  enterEdit: 'canEdit',
  move: 'canMovePanel',
  resize: 'canResizePanel',
  lock: 'canLockPanel',
  remove: 'canRemovePanel',
} as const;

/** Asks the hook of an action; true without one, false unless it returns true. */
function getVerdict(
  permissions: DashboardPermissions,
  ask: DashboardPermissionContext,
): unknown {
  const hook = permissions[HOOKS[ask.action]];
  if (!hook) return true;
  try {
    return hook(ask);
  } catch (error) {
    devWarn('dashboard-layout', `${HOOKS[ask.action]} threw: ${String(error)}`);
    return false;
  }
}

/** True only when the hook of a panel action returns true at once. */
export function canPanelAction(
  permissions: DashboardPermissions,
  ask: DashboardPermissionContext,
): boolean {
  return getVerdict(permissions, ask) === true;
}

/** The answer of `canEdit`: a boolean at once, or a promise of one that never rejects. */
export function getEnterVerdict(
  permissions: DashboardPermissions,
  context: unknown,
): boolean | Promise<boolean> {
  const verdict = getVerdict(permissions, { action: 'enterEdit', context });
  if (!(verdict instanceof Promise)) return verdict === true;
  return verdict.then(
    (allowed) => allowed === true,
    () => false,
  );
}
