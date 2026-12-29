/** Lock changes, adding and removing panels, the lock buttons and the edit toolbar of the editing rules. */
import type { ReactiveController } from 'lit';
import type { DashboardItem } from './dashboard-layout-types.js';
import type {
  DashboardEditingOptions,
  DashboardLockFlags,
} from './dashboard-editing-types.js';
import type { DashboardGateRules } from './dashboard-editing-gates.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

const FLAGS = ['locked', 'static', 'draggable', 'resizable'] as const;
const FOCUSABLE = 'button:not([disabled]), [href], input, select, [tabindex]';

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

/** Moves focus along a toolbar with the arrow, Home and End keys. */
function handleToolbarKey(event: Event): void {
  const { key, target, currentTarget } = event as KeyboardEvent;
  const bar = currentTarget as HTMLElement;
  const items = [...bar.querySelectorAll<HTMLElement>(FOCUSABLE)];
  const at = items.indexOf(target as HTMLElement);
  const next = {
    ArrowRight: (at + 1) % items.length,
    ArrowLeft: (at + items.length - 1) % items.length,
    Home: 0,
    End: items.length - 1,
  }[key];
  if (at < 0 || next === undefined) return;
  event.preventDefault();
  items[next]!.focus();
}

export class DashboardActions implements ReactiveController {
  private readonly buttons = new Map<string, HTMLButtonElement>();
  /** Where the toolbar stands while it is out of the page. */
  private readonly place: Comment | undefined;

  constructor(
    private readonly host: WarDashboardLayout,
    private readonly options: DashboardEditingOptions,
    private readonly rules: DashboardActionRules,
  ) {
    const { toolbar } = options;
    if (toolbar) {
      this.place = host.ownerDocument.createComment('toolbar');
      toolbar.before(this.place);
      toolbar.setAttribute('role', 'toolbar');
      toolbar.addEventListener('keydown', handleToolbarKey);
    }
    host.addController(this);
  }

  hostUpdated(): void {
    this.syncToolbar();
    this.syncLockButtons();
  }

  /** Changes the lock flags of a panel; false without the panel or the permission. */
  setPanelLock(id: string, flags: DashboardLockFlags): boolean {
    const panel = this.host.getPanel(id);
    if (!panel) return false;
    if (!this.rules.isPermitted('lock', panel)) {
      this.rules.emitDenied('lock', id);
      return false;
    }
    const previous = getFlags(panel);
    const next = { ...previous, ...flags };
    this.host.updateItem(id, flags);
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
    for (const button of this.buttons.values()) button.remove();
    this.buttons.clear();
    const { toolbar } = this.options;
    if (!toolbar) return;
    if (!toolbar.isConnected) this.place!.after(toolbar);
    this.place!.remove();
    toolbar.removeEventListener('keydown', handleToolbarKey);
    toolbar.removeAttribute('role');
  }

  private isOpen(action: string, id: string, force?: boolean): boolean {
    if (force || this.host.mode === 'edit') return true;
    this.rules.emit('war-action-rejected', { action, id, reason: 'mode' });
    return false;
  }

  /** The toolbar is in the page only in edit mode. */
  private syncToolbar(): void {
    const { toolbar } = this.options;
    if (!toolbar) return;
    if (this.host.mode === 'view') toolbar.remove();
    else if (!toolbar.isConnected) this.place!.after(toolbar);
  }

  private syncLockButtons(): void {
    if (!this.options.showLockButton) return;
    const panels =
      this.host.mode === 'edit'
        ? this.host
            .getLayout()
            .filter((panel) => this.rules.isPermitted('lock', panel))
        : [];
    for (const [id, button] of this.buttons)
      if (!panels.some((panel) => panel.id === id)) {
        button.remove();
        this.buttons.delete(id);
      }
    for (const panel of panels) this.syncLockButton(panel);
  }

  private syncLockButton(panel: DashboardItem): void {
    const { id } = panel;
    let button = this.buttons.get(id);
    if (!button) {
      button = this.host.ownerDocument.createElement('button');
      button.type = 'button';
      button.slot = `actions-${id}`;
      button.textContent = '\u{1F512}';
      button.addEventListener('click', () => {
        this.setPanelLock(id, { locked: !this.host.getPanel(id)?.locked });
      });
      this.buttons.set(id, button);
      this.host.append(button);
    }
    const label =
      this.options.lockButtonLabel?.(panel) ?? `Lock ${panel.title ?? id}`;
    const pressed = String(!!panel.locked);
    if (button.getAttribute('aria-label') !== label)
      button.setAttribute('aria-label', label);
    if (button.getAttribute('aria-pressed') !== pressed)
      button.setAttribute('aria-pressed', pressed);
  }
}
