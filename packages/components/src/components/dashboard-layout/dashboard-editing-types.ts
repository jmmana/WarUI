import type {
  DashboardDocument,
  DashboardRestoreResult,
} from './dashboard-editing-layout.js';
import type { DashboardItem } from './dashboard-layout-types.js';
import type { DashboardPermissions } from './dashboard-permissions.js';

export type Mode = 'edit' | 'view';

/** The detail of `war-mode-change`, and what `beforeModeChange` is asked. */
export interface DashboardModeChange {
  previousMode: Mode;
  mode: Mode;
  /** `api`: setMode or applyMode. `direct`: `editable` was set. `permission`: it was revoked. */
  source: 'api' | 'direct' | 'permission';
}

export type DashboardLockFlags = Partial<
  Pick<DashboardItem, 'locked' | 'static' | 'draggable' | 'resizable'>
>;

/** What the lock button and `toggleLock` flip: `locked`, `static`, `draggable` or `resizable`. */
export type DashboardLockLevel = 'locked' | 'static' | 'position' | 'size';

/** Why a panel is marked. */
export type DashboardLockKind = 'static' | 'locked' | 'position' | 'size';

export interface DashboardLockIndicator {
  /** @default 'badge' */
  style?: 'badge' | 'border' | 'none';
  /** The corner of the badge. @default 'bottom-start' */
  position?: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  /** Your own mark in place of the icons; null for none. */
  render?: (
    panel: DashboardItem,
    kinds: DashboardLockKind[],
  ) => Node | string | null;
}

/** Why the grid is drawn behind the panels in edit mode. */
export interface DashboardOverlay {
  /** @default true */
  show?: boolean;
  /** Only while a panel is moved or resized. */
  showDuringDragOnly?: boolean;
  /** @default 'lines' */
  style?: 'lines' | 'dots' | 'cells';
}

export type DashboardMessageKey =
  | 'editOn'
  | 'editOff'
  | 'lock'
  | 'unlock'
  | 'denied'
  | 'deniedPanel'
  | 'dirty'
  | 'clean'
  | 'grab'
  | 'move'
  | 'resize'
  | 'drop'
  | 'cancel'
  | 'rejected'
  | 'blocked';

export interface DashboardAnnouncer {
  /** @default true */
  enabled?: boolean;
  /**
   * Your own texts. Mode, lock and refusal take `{count}`, `{locked}` and
   * `{title}`; `grab` to `blocked` (keyboard and pointer) take `{title}`,
   * `{x}`, `{y}`, `{w}` and `{h}`.
   */
  messages?: Partial<Record<DashboardMessageKey, string>>;
}

export interface DashboardEditingOptions {
  /** The cells panels snap to, in edit mode. */
  editOverlay?: DashboardOverlay;
  /** Says mode changes with counts, lock changes and refusals. */
  announcer?: DashboardAnnouncer;
  /** Tracks changes for Save and Cancel. Leaving edit mode keeps them unless `autoCommit` is false. */
  session?: { autoCommit?: boolean };
  /** Settings shown inside a panel only in edit mode; `panel.renderEditContent` wins. */
  renderEditContent?: (panel: DashboardItem) => Node | string | null;
  /** A mark on the panels that cannot move or resize, in edit mode. */
  lockIndicator?: DashboardLockIndicator;
  /** @default 'locked' */
  lockLevel?: DashboardLockLevel;
  /** A lock button in the header of each panel the role may lock, in edit mode. */
  showLockButton?: boolean;
  /** The accessible name of that button. @default 'Lock <title>' */
  lockButtonLabel?: (panel: DashboardItem) => string;
  /** An element of yours that is in the page only in edit mode. */
  toolbar?: HTMLElement;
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
  /** With `session`: true while the layout differs from the one on the way into edit mode. */
  readonly isDirty: boolean;
  /** The layout as data to store; `includeMode` adds the mode. */
  serialize(options?: { includeMode?: boolean }): DashboardDocument;
  /** Reads stored text or data back; a bad one changes nothing and says why. */
  restore(input: unknown): DashboardRestoreResult;
  /** With `announcer`: says a message in the dashboard's live region. */
  announce(message: string, options?: { assertive?: boolean }): void;
  /** Switches mode once the guards agree; resolves to whether it is now that mode. */
  applyMode(mode: Mode): Promise<boolean>;
  /** Asks the hooks again; leaves edit mode when `canEdit` no longer allows it. */
  updatePermissions(): Promise<boolean>;
  /** Changes lock flags; `war-panel-lock-change` carries the ones before and after. */
  setPanelLock(id: string, flags: DashboardLockFlags): boolean;
  /** Refused in view mode, with `war-action-rejected`, unless `force`. */
  addPanel(item: DashboardItem, options?: { force?: boolean }): boolean;
  /** As `addPanel`; `force` never passes over `canRemovePanel`. */
  removePanel(id: string, options?: { force?: boolean }): boolean;
  /** True while an answer is awaited: keep the edit switch disabled. */
  readonly isPending: boolean;
  /** Gives the element back as it was. */
  close(): void;
}
