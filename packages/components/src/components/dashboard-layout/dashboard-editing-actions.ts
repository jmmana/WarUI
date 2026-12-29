/** Lock changes, adding and removing panels, the lock buttons and the edit toolbar of the editing rules. */
import type { ReactiveController } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { closeDrag, type DragHost } from './drag-session.js';
import {
  createDashboardToolbar,
  focusDashboard,
  hasFocusWithin,
  type DashboardToolbar,
} from './dashboard-editing-toolbar.js';
import { getSpeaker } from './dashboard-editing-messages.js';
import type { DashboardItem } from './dashboard-layout-types.js';
import type {
  DashboardEditingOptions,
  DashboardLockFlags,
  DashboardLockLevel,
} from './dashboard-editing-types.js';
import type { DashboardGateRules } from './dashboard-editing-gates.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

const FLAGS = ['locked', 'static', 'draggable', 'resizable'] as const;

/** What the rules give these actions. */
export interface DashboardActionRules extends Pick<
  DashboardGateRules,
  'isPermitted' | 'emitDenied'
> {
  emit(type: string, detail: unknown): void;
}

const getFlags = (panel: DashboardItem) =>
  Object.fromEntries(
    FLAGS.flatMap((flag) =>
      panel[flag] === undefined ? [] : [[flag, panel[flag]]],
    ),
  );

/** True when the panel is locked at the level the lock button and `toggleLock` use. */
function isLockedAt(
  panel: DashboardItem,
  level: DashboardLockLevel,
  defaults: NonNullable<DashboardEditingOptions['defaults']>,
): boolean {
  if (level === 'locked' || level === 'static') return !!panel[level];
  const flag = level === 'position' ? 'draggable' : 'resizable';
  return (panel[flag] ?? defaults[flag]) === false;
}

/** The flags that flip that lock. */
function getLockFlip(
  panel: DashboardItem,
  level: DashboardLockLevel,
  defaults: NonNullable<DashboardEditingOptions['defaults']>,
): DashboardLockFlags {
  const locked = isLockedAt(panel, level, defaults);
  if (level === 'locked' || level === 'static') return { [level]: !locked };
  return { [level === 'position' ? 'draggable' : 'resizable']: locked };
}

export class DashboardActions implements ReactiveController {
  private readonly buttons = new Map<string, HTMLButtonElement>();
  private readonly toolbar: DashboardToolbar | undefined;

  constructor(
    private readonly host: WarDashboardLayout,
    private readonly options: DashboardEditingOptions,
    private readonly rules: DashboardActionRules,
  ) {
    if (options.toolbar)
      this.toolbar = createDashboardToolbar(host, options.toolbar);
    host.addController(this);
  }

  hostUpdated(): void {
    this.toolbar?.sync();
    this.syncLockButtons();
  }

  /** Flips the lock of the configured level; false as `setPanelLock`. */
  toggleLock(id: string): boolean {
    const panel = this.host.getPanel(id);
    const { lockLevel = 'locked', defaults = {} } = this.options;
    const flags = panel ? getLockFlip(panel, lockLevel, defaults) : {};
    return this.setPanelLock(id, flags);
  }

  /** Changes the lock flags of a panel; false without the panel or the permission. */
  setPanelLock(id: string, flags: DashboardLockFlags): boolean {
    const panel = this.host.getPanel(id);
    if (!panel) {
      devWarn('dashboard-layout', `no panel "${id}" to lock`);
      return false;
    }
    if (!this.rules.isPermitted('lock', panel)) {
      this.rules.emitDenied('lock', id);
      return false;
    }
    const previous = getFlags(panel);
    const next = { ...previous, ...flags };
    const element = this.host as unknown as DragHost;
    // A move or resize of this panel ends first, so it never outlives the lock.
    if (element.drag?.id === id) closeDrag(element, false);
    this.host.updateItem(id, flags);
    if (!!previous['locked'] !== !!next['locked'])
      this.emitLockMessage(panel, !!next['locked']);
    const locked = !!next['locked'];
    this.rules.emit('war-panel-lock-change', { id, locked, previous, next });
    return true;
  }

  addPanel(item: DashboardItem, options: { force?: boolean } = {}): boolean {
    if (!this.isOpen('addPanel', item.id, options.force)) return false;
    this.host.addItem(item);
    return true;
  }

  /** `force` passes over the mode, never over the permission. */
  removePanel(id: string, options: { force?: boolean } = {}): boolean {
    const panel = this.host.getPanel(id);
    if (!panel || !this.isOpen('removePanel', id, options.force)) return false;
    if (!this.rules.isPermitted('remove', panel)) {
      this.rules.emitDenied('remove', id);
      return false;
    }
    this.host.removeItem(id);
    return true;
  }

  close(): void {
    this.host.removeController(this);
    this.closeButtons([...this.buttons.keys()]);
    this.toolbar?.close();
  }

  private isLocked(panel: DashboardItem): boolean {
    const { lockLevel = 'locked', defaults = {} } = this.options;
    return isLockedAt(panel, lockLevel, defaults);
  }

  private emitLockMessage(panel: DashboardItem, locked: boolean): void {
    const element = this.host as unknown as DragHost;
    const title = panel.title ?? panel.id;
    element.speak(
      element.text(locked ? 'dashLocked' : 'dashUnlockedMsg', { title }),
    );
  }

  private isOpen(action: string, id: string, force?: boolean): boolean {
    if (force || this.host.mode === 'edit') return true;
    this.rules.emit('war-action-rejected', { action, id, reason: 'mode' });
    return false;
  }

  private syncLockButtons(): void {
    if (!this.options.showLockButton) return;
    const panels =
      this.host.mode === 'edit'
        ? this.host
            .getLayout()
            .filter((panel) => this.rules.isPermitted('lock', panel))
        : [];
    this.closeButtons(
      [...this.buttons.keys()].filter(
        (id) => !panels.some((panel) => panel.id === id),
      ),
    );
    for (const panel of panels) this.syncLockButton(panel);
  }

  private closeButtons(ids: string[]): void {
    let hasFocus = false;
    for (const id of ids) {
      const button = this.buttons.get(id)!;
      hasFocus ||= hasFocusWithin(button);
      button.remove();
      this.buttons.delete(id);
    }
    if (hasFocus) focusDashboard(this.host);
  }

  private syncLockButton(panel: DashboardItem): void {
    const { id } = panel;
    let button = this.buttons.get(id);
    if (!button) {
      button = this.host.ownerDocument.createElement('button');
      button.type = 'button';
      button.slot = `actions-${id}`;
      button.textContent = '\u{1F512}';
      button.addEventListener('click', () => this.toggleLock(id));
      this.buttons.set(id, button);
      this.host.append(button);
    }
    const label =
      this.options.lockButtonLabel?.(panel) ??
      getSpeaker(this.host).text('dashLockButton', {
        title: panel.title ?? id,
      });
    const pressed = String(this.isLocked(panel));
    if (button.getAttribute('aria-label') !== label)
      button.setAttribute('aria-label', label);
    if (button.getAttribute('aria-pressed') !== pressed)
      button.setAttribute('aria-pressed', pressed);
  }
}
