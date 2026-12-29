import type { DashboardPermissions } from './dashboard-permissions.js';

export type Mode = 'edit' | 'view';

/** The detail of `war-mode-change`, and what `beforeModeChange` is asked. */
export interface DashboardModeChange {
  previousMode: Mode;
  mode: Mode;
  /** `api`: setMode or applyMode. `direct`: `editable` was set. `permission`: it was revoked. */
  source: 'api' | 'direct' | 'permission';
}

export interface DashboardEditingOptions {
  permissions?: DashboardPermissions;
  /** Passed to every hook as `context`. */
  context?: () => unknown;
  /** What a panel without its own `draggable` or `resizable` gets. */
  defaults?: { draggable?: boolean; resizable?: boolean };
  /** Returning or resolving to false keeps the current mode; so does a rejection. */
  beforeModeChange?: (
    change: DashboardModeChange,
  ) => boolean | void | Promise<boolean | void>;
  /** A panel dropped on a static one goes to the nearest free place, not back. */
  dropOnStatic?: 'nearest';
  /** Panels that cannot move show no grip instead of a disabled one. */
  hideLockedGrips?: boolean;
}

export interface DashboardEditing {
  getMode(): Mode;
  /** Switches mode once the guards agree; resolves to whether it is now that mode. */
  applyMode(mode: Mode): Promise<boolean>;
  /** Asks the hooks again; leaves edit mode when `canEdit` no longer allows it. */
  updatePermissions(): Promise<boolean>;
  /** True while an answer is awaited: keep the edit switch disabled. */
  readonly isPending: boolean;
  /** Gives the element back as it was. */
  close(): void;
}
