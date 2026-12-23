import { type UiState, type Row } from './sidebar-types.js';
import { put } from './sidebar-state.js';
import { getSidebarHost } from './sidebar-host.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { type WarSidebarState, type WarSidebarItem } from './sidebar-model.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the runtime state fields of the sidebar. */
export class SidebarStateBase extends WarElement {
  /** Reactive view state that is not part of the public API. */
  protected readonly ui: UiState = {
    narrow: false,
    peek: false,
    menuFor: '',
    showNotifications: false,
    tourStep: 0,
    first: 0,
    tipsOff: false,
    announcement: '',
  };

  protected put<K extends keyof UiState>(key: K, value: UiState[K]): void { put<K>(getSidebarHost(this), key, value); }

  protected readonly localize = new LocalizeController(this);

  protected readonly restore = new FocusRestoreController(this);

  protected readonly trap = new FocusTrapController(this, () => getSidebarHost(this).stops());

  protected media: MediaQueryList | undefined;

  protected autoMedia: MediaQueryList | undefined;

  protected beforeAuto: boolean | undefined;

  protected resizer: ResizeObserver | undefined;

  protected modal = false;

  protected saved: WarSidebarState = {};

  protected history: WarSidebarState[] = [];

  protected readonly lazy = new Map<string, readonly WarSidebarItem[]>();

  protected readonly pending = new Set<string>();

  protected readonly failed = new Set<string>();

  protected warnings: string[] = [];

  protected log: string[] = [];

  protected tree: WarSidebarItem[] = [];

  protected visibleRows: Row[] = [];

  protected changes = '';

  protected renders = 0;

  protected typed = '';

  protected typedAt = 0;

  protected dragged = '';

  protected hoverTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly observer =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => this.requestUpdate());
}
