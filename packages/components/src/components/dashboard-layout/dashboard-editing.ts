/**
 * Edit mode rules for a `war-dashboard-layout`, for the pages that need them:
 * permissions, defaults for draggable and resizable, a guard that may ask
 * first, and a drop that goes around static panels. Nothing of it is in the
 * first load of the dashboard.
 */
import { devWarn } from '../../base/dev-warn.js';
import type { DashboardItem } from './dashboard-layout-types.js';
import {
  canPanelAction,
  getEnterVerdict,
  type DashboardPermissionContext,
} from './dashboard-permissions.js';
import type {
  DashboardEditing,
  DashboardEditingOptions,
  DashboardModeChange,
  Mode,
} from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export type {
  DashboardPermissionContext,
  DashboardPermissions,
} from './dashboard-permissions.js';
export type {
  DashboardEditing,
  DashboardEditingOptions,
  DashboardModeChange,
} from './dashboard-editing-types.js';

/** The members of the element these rules stand in front of. */
interface Internals {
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

class Editing implements DashboardEditing {
  private readonly inner: Internals;
  private readonly abort = new AbortController();
  private source: DashboardModeChange['source'] = 'direct';
  /** True once edit mode was allowed, so the change to it is not asked again. */
  private isAllowed = false;
  private sequence = 0;
  isPending = false;

  constructor(
    private readonly host: WarDashboardLayout,
    private readonly options: DashboardEditingOptions,
  ) {
    this.inner = host as unknown as Internals;
    this.applyGates();
    this.inner.nearestFree = options.dropOnStatic === 'nearest';
    host.toggleAttribute('data-hide-locked-grips', !!options.hideLockedGrips);
    host.addEventListener(
      'war-edit-mode-change',
      () => this.handleModeChange(),
      { signal: this.abort.signal },
    );
    if (host.editable) this.handleDirectEdit();
    this.inner.requestUpdate();
  }

  getMode(): Mode {
    return this.host.mode;
  }

  applyMode(mode: Mode): Promise<boolean> {
    return this.setPendingMode(mode);
  }

  /** `enter` is the answer of `canEdit` when it was asked already. */
  private async setPendingMode(
    mode: Mode,
    enter?: boolean | Promise<boolean>,
  ): Promise<boolean> {
    if (mode !== 'edit' && mode !== 'view') {
      devWarn('dashboard-layout', `invalid mode "${String(mode)}"`);
      return false;
    }
    // A later request replaces one that is still waiting.
    const turn = ++this.sequence;
    if (mode === this.host.mode) return this.setPending(false, true);
    this.setPending(true);
    const allowed = await this.getAnswer(mode, enter);
    if (turn !== this.sequence) return false;
    this.setPending(false);
    return allowed && this.setAllowedMode(mode);
  }

  async updatePermissions(): Promise<boolean> {
    const allowed = await this.getEnterAnswer();
    if (!allowed && this.host.editable) {
      this.sequence++;
      this.source = 'permission';
      this.host.editable = false;
      this.emitDenied('enterEdit');
    }
    this.inner.requestUpdate();
    return allowed;
  }

  close(): void {
    this.abort.abort();
    const own = this.host as unknown as Record<string, unknown>;
    for (const name of [
      'canDrag',
      'canResize',
      'setMode',
      'moveItem',
      'resizeItem',
      'toggleLock',
      'nearestFree',
    ])
      delete own[name];
    this.host.removeAttribute('data-hide-locked-grips');
    this.inner.requestUpdate();
  }

  private setPending(pending: boolean, result = false): boolean {
    if (pending !== this.isPending) {
      this.isPending = pending;
      this.emit('war-edit-pending', { pending });
    }
    return result;
  }

  private emit(type: string, detail: unknown): void {
    this.host.dispatchEvent(
      new CustomEvent(type, { detail, bubbles: true, composed: true }),
    );
  }

  private emitDenied(action: string, id?: string): void {
    this.emit('war-permission-denied', { action, ...(id ? { id } : {}) });
  }

  private getEnterAnswer(): boolean | Promise<boolean> {
    return getEnterVerdict(
      this.options.permissions ?? {},
      this.options.context?.(),
    );
  }

  /** The permission to enter, then the guard of the page. */
  private async getAnswer(
    mode: Mode,
    enter?: boolean | Promise<boolean>,
  ): Promise<boolean> {
    if (mode === 'edit' && !(await (enter ?? this.getEnterAnswer()))) {
      this.emitDenied('enterEdit');
      return false;
    }
    try {
      const previousMode = this.host.mode;
      const change = { previousMode, mode, source: 'api' as const };
      return (await this.options.beforeModeChange?.(change)) !== false;
    } catch (error) {
      devWarn('dashboard-layout', `beforeModeChange: ${String(error)}`);
      return false;
    }
  }

  /** The element's own setMode, with its `war-before-mode-change`. */
  private setAllowedMode(mode: Mode): boolean {
    this.isAllowed = mode === 'edit';
    this.source = 'api';
    const prototype = Object.getPrototypeOf(this.host) as Internals;
    const changed = prototype.setMode.call(this.host, mode);
    if (!changed) this.source = 'direct';
    return changed;
  }

  /** `editable` set without asking: by the attribute, the property or `beginEdit`. */
  private handleDirectEdit(): void {
    const verdict = this.getEnterAnswer();
    if (verdict === true) {
      this.isAllowed = true;
      return;
    }
    // Not during the element's own update, which would not draw it again.
    queueMicrotask(() => {
      this.host.editable = false;
      if (verdict === false) this.emitDenied('enterEdit');
      else void this.setPendingMode('edit', verdict);
    });
  }

  private handleModeChange(): void {
    const { mode } = this.host;
    if (mode === 'edit' && !this.isAllowed) {
      this.handleDirectEdit();
      if (!this.isAllowed) return;
    }
    // Leaving a mode that was never allowed is not a change.
    if (mode === 'view' && !this.isAllowed) return;
    const previousMode = mode === 'edit' ? 'view' : 'edit';
    this.emit('war-mode-change', { previousMode, mode, source: this.source });
    this.isAllowed = mode === 'edit';
    this.source = 'direct';
  }

  private isPermitted(
    action: DashboardPermissionContext['action'],
    panel: DashboardItem,
  ): boolean {
    const context = this.options.context?.();
    const ask = { action, panel, context };
    return canPanelAction(this.options.permissions ?? {}, ask);
  }

  /** Puts the permissions and defaults in front of the element's own rules. */
  private applyGates(): void {
    const { inner } = this;
    const base = Object.getPrototypeOf(this.host) as Internals;
    const { draggable, resizable } = this.options.defaults ?? {};
    inner.canDrag = (item) =>
      base.canDrag.call(this.host, {
        ...item,
        draggable: item.draggable ?? draggable,
      }) && this.isPermitted('move', item);
    inner.canResize = (item) =>
      base.canResize.call(this.host, {
        ...item,
        resizable: item.resizable ?? resizable,
      }) && this.isPermitted('resize', item);
    inner.setMode = (mode) => this.handleSetMode(mode);
    this.applyApiGates(base);
  }

  /** Refuses the calls a permission denies, and says so. */
  private applyApiGates(base: Internals): void {
    const gate = (
      action: 'move' | 'resize' | 'lock',
      id: string,
    ): boolean => {
      const panel = this.inner.getPanel(id);
      if (!panel || this.isPermitted(action, panel)) return true;
      this.emitDenied(action, id);
      return false;
    };
    this.inner.moveItem = (id, x, y) =>
      gate('move', id) && base.moveItem.call(this.host, id, x, y);
    this.inner.resizeItem = (id, w, h) =>
      gate('resize', id) && base.resizeItem.call(this.host, id, w, h);
    this.inner.toggleLock = (id) => {
      if (gate('lock', id)) base.toggleLock.call(this.host, id);
    };
  }

  /** setMode stays synchronous when every answer is; otherwise it says false and asks. */
  private handleSetMode(mode: Mode): boolean {
    if (mode === this.host.mode) {
      void this.applyMode(mode);
      return true;
    }
    const enter = mode === 'edit' ? this.getEnterAnswer() : true;
    if (!this.options.beforeModeChange) {
      if (enter === true) return this.setAllowedMode(mode);
      if (enter === false) {
        this.emitDenied('enterEdit');
        return false;
      }
    }
    void this.setPendingMode(mode, enter);
    return false;
  }
}

/** Puts edit mode rules on a dashboard; `close()` takes them off again. */
export function createDashboardEditing(
  host: WarDashboardLayout,
  options: DashboardEditingOptions = {},
): DashboardEditing {
  return new Editing(host, options);
}
