import type { DashboardItem } from './dashboard-layout-types.js';

/** Every layout action a key combination can be bound to. */
export type DashboardShortcutAction =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'firstInRow'
  | 'lastInRow'
  | 'first'
  | 'last'
  | 'toggleEdit'
  | 'grab'
  | 'drop'
  | 'cancel'
  | 'resizeLeft'
  | 'resizeRight'
  | 'resizeUp'
  | 'resizeDown'
  | 'enterContent'
  | 'exitContent'
  | 'remove'
  | 'maximize'
  | 'openMenu';

/** One, none or several combinations such as `Control+Alt+E`; `null` turns the action off. */
export type DashboardShortcutMap = Partial<
  Record<DashboardShortcutAction, string | readonly string[] | null>
>;

/** Why a keyboard action was not done. */
export type DashboardRefusal =
  | 'static'
  | 'locked'
  | 'not-draggable'
  | 'not-resizable'
  | 'blocked'
  | 'limit'
  | 'single-column'
  | 'rejected';

/** An extra item of the panel menu. */
export interface DashboardMenuItem {
  id: string;
  label: string;
  isDisabled?: (panel: DashboardItem) => boolean;
  run: (panel: DashboardItem) => void;
}

/** What the page's settings content can do with the modal that holds it. */
export interface DashboardSettingsHandle {
  panel: DashboardItem;
  close: (reason?: 'save' | 'cancel') => void;
}

/** Options of `createDashboardKeyboard`. */
export interface DashboardKeyboardOptions {
  /** One tab stop for the whole dashboard. Default true. */
  rovingFocus?: boolean;
  initialFocusPanelId?: string;
  /** `spatial` (default) follows the panel rectangles. */
  navigationStrategy?: 'spatial' | 'dom-order';
  wrapNavigation?: boolean;
  /** What Home and End call a row. Default `grid-row`. */
  rowDefinition?: 'grid-row' | 'visual-band';
  shortcuts?: DashboardShortcutMap;
  /** Match `KeyboardEvent.code`, for layout-independent bindings. */
  useCode?: boolean;
  /** False keeps the dashboard in view mode. Default true. */
  canEdit?: boolean;
  /** A button of the page that switches edit mode. */
  toggleButton?: HTMLElement;
  moveStep?: number;
  resizeStep?: number;
  resizeAnchor?: 'bottom-right' | 'top-left';
  /** Shift+arrow acts only on a grabbed panel. */
  isGrabRequiredToResize?: boolean;
  /** `visual` (default) follows the screen in right-to-left. */
  rtlArrowMapping?: 'visual' | 'logical';
  contentFocusMode?: 'explicit' | 'natural-tab';
  onPrimaryAction?: (panel: DashboardItem) => void;
  focusOnAdd?: 'new-panel' | 'trigger' | 'none';
  focusOnRemove?: 'next' | 'previous' | 'nearest-spatial' | 'container';
  /** Ask before the remove shortcut; `true` uses the browser's confirm. */
  confirmRemove?:
    boolean | ((panel: DashboardItem) => boolean | Promise<boolean>);
  maximizePresentation?: 'overlay' | 'in-place';
  maximizeReturnFocus?: 'trigger' | 'panel';
  /** Content of the settings modal of a panel. */
  settings?: (panel: DashboardItem, handle: DashboardSettingsHandle) => Node;
  onBeforeFocusReturn?: (
    target: HTMLElement,
    panelId: string,
  ) => HTMLElement | void;
  panelMenuItems?: readonly DashboardMenuItem[];
  focusIndicatorMode?: 'focus-visible' | 'always';
  liveRegionPoliteness?: 'polite' | 'assertive';
  /** `terse` leaves the size out while moving. */
  verbosity?: 'terse' | 'full';
  /** Templates over the built-in texts; `{title} {x} {y} {w} {h} {cols} {rows}`. */
  messages?: Record<string, string>;
  /** Templates used in right-to-left, over `messages`. */
  rtlMessages?: Record<string, string>;
  /** Keep focus on the same panel through layout changes. Default true. */
  preserveFocus?: boolean;
}

/** The handle `createDashboardKeyboard` returns. */
export interface DashboardKeyboard {
  setOptions(options: DashboardKeyboardOptions): void;
  setShortcuts(map: DashboardShortcutMap): string[];
  getShortcuts(): Record<DashboardShortcutAction, string[]>;
  setEditMode(
    isEdit: boolean,
    trigger?: 'keyboard' | 'pointer' | 'api',
  ): boolean;
  focusPanel(
    id: string,
    options?: { preventScroll?: boolean; announce?: boolean; force?: boolean },
  ): boolean;
  getFocusedPanelId(): string;
  isGrabbed(id: string): boolean;
  updatePosition(id: string, x: number, y: number): boolean;
  updateSize(id: string, w: number, h: number): boolean;
  createPanel(item: DashboardItem, options?: { focus?: boolean }): boolean;
  createPanels(
    items: readonly DashboardItem[],
    options?: { focus?: boolean },
  ): number;
  applyRemoval(ids: string | readonly string[]): boolean;
  setLayout(layout: readonly DashboardItem[]): void;
  applyInitialLayout(): void;
  openMaximized(id: string, trigger?: HTMLElement): boolean;
  closeMaximized(): boolean;
  readonly maximizedPanelId: string;
  openSettings(id: string, trigger?: HTMLElement): boolean;
  closeSettings(
    reason?: 'save' | 'cancel' | 'escape' | 'backdrop' | 'api',
  ): boolean;
  openMenu(id: string): boolean;
  closeMenu(): void;
  emitAnnouncement(message: string): void;
  close(): void;
}
