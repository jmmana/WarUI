/**
 * Edit mode rules for a `war-dashboard-layout`, for the pages that need them:
 * permissions, defaults for draggable and resizable, a guard that may ask
 * first, and a drop that goes around static panels. Nothing of it is in the
 * first load of the dashboard.
 */
import { devWarn } from '../../base/dev-warn.js';
import type { DashboardItem } from './dashboard-layout-types.js';
import { DashboardActions } from './dashboard-editing-actions.js';
import {
  createEditingParts,
  type DashboardParts,
} from './dashboard-editing-parts.js';
import { DashboardEditingData } from './dashboard-editing-data.js';
import {
  canPanelAction,
  getEnterVerdict,
  type DashboardPermissionContext,
} from './dashboard-permissions.js';
import { applyGates, type Internals } from './dashboard-editing-gates.js';
import type {
  DashboardEditing,
  DashboardEditingOptions,
  DashboardLockFlags,
  DashboardModeChange,
  Mode,
} from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export type {
  DashboardPermissionContext,
  DashboardPermissions,
} from './dashboard-permissions.js';
export type * from './dashboard-editing-types.js';
export { handleDashboardMode } from './dashboard-mode-context.js';
export type { DashboardModeContext } from './dashboard-mode-context.js';
export type * from './dashboard-editing-layout.js';
export type { DashboardPanelChange } from './dashboard-editing-diff.js';

class Editing extends DashboardEditingData implements DashboardEditing {
  private readonly inner: Internals;
  private readonly abort = new AbortController();
  private source: DashboardModeChange['source'] = 'direct';
  /** True once edit mode was allowed, so the change to it is not asked again. */
  private isAllowed = false;
  private sequence = 0;
  /** How many times `canEdit` was asked: only the latest question may act later. */
  private asked = 0;
  isPending = false;
  private readonly actions: DashboardActions;
  protected readonly parts: DashboardParts;

  constructor(
    host: WarDashboardLayout,
    private readonly options: DashboardEditingOptions,
  ) {
    super(host);
    this.inner = host as unknown as Internals;
    applyGates(host, options.defaults ?? {}, {
      isPermitted: (action, panel) => this.isPermitted(action, panel),
      emitDenied: (action, id) => this.emitDenied(action, id),
      handleSetMode: (mode) => this.handleSetMode(mode),
      toggleLock: (id) => this.actions.toggleLock(id),
    });
    this.actions = new DashboardActions(host, options, {
      isPermitted: (action, panel) => this.isPermitted(action, panel),
      emit: (type, detail) => this.emit(type, detail),
      emitDenied: (action, id) => this.emitDenied(action, id),
    });
    this.parts = createEditingParts(host, options);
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
    if (this.abort.signal.aborted) return false;
    // A later request replaces one that is still waiting.
    const turn = ++this.sequence;
    if (mode === this.host.mode) return this.setPending(false, true);
    this.setPending(true);
    const allowed = await this.getAnswer(mode, turn, enter);
    if (turn !== this.sequence) return false;
    this.setPending(false);
    return allowed && this.setAllowedMode(mode);
  }

  async updatePermissions(): Promise<boolean> {
    if (this.abort.signal.aborted) return false;
    const answer = this.getEnterAnswer();
    const turn = this.asked;
    const allowed = await answer;
    // Closed, or `canEdit` was asked again since: that answer decides.
    if (this.abort.signal.aborted || turn !== this.asked) return allowed;
    if (!allowed) this.handleRevoked();
    this.inner.requestUpdate();
    return allowed;
  }

  setPanelLock(id: string, flags: DashboardLockFlags): boolean {
    return this.actions.setPanelLock(id, flags);
  }

  addPanel(item: DashboardItem, options?: { force?: boolean }): boolean {
    return this.actions.addPanel(item, options);
  }

  removePanel(id: string, options?: { force?: boolean }): boolean {
    return this.actions.removePanel(id, options);
  }

  close(): void {
    if (this.abort.signal.aborted) return;
    this.actions.close();
    this.parts.close();
    // Whatever is still waiting for an answer is dropped.
    this.sequence++;
    this.setPending(false);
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

  /** Leaves edit mode, or drops the way into it that is still being asked. */
  private handleRevoked(): void {
    const wasEntering = this.isPending;
    this.sequence++;
    this.setPending(false);
    if (this.host.editable) {
      this.source = 'permission';
      // With a session, what was not saved goes.
      if (this.parts.session) this.host.revertEdit();
      else this.host.editable = false;
    } else if (!wasEntering) return;
    this.emitDenied('enterEdit');
  }

  private setPending(pending: boolean, result = false): boolean {
    if (pending !== this.isPending) {
      this.isPending = pending;
      this.emit('war-edit-pending', { pending });
    }
    return result;
  }

  private emit(type: string, detail: unknown): void {
    if (this.abort.signal.aborted) return;
    this.host.dispatchEvent(
      new CustomEvent(type, { detail, bubbles: true, composed: true }),
    );
  }

  private emitDenied(action: string, id?: string): void {
    this.emit('war-permission-denied', { action, ...(id ? { id } : {}) });
  }

  private getEnterAnswer(): boolean | Promise<boolean> {
    this.asked++;
    return getEnterVerdict(
      this.options.permissions ?? {},
      this.options.context?.(),
    );
  }

  /** The permission to enter, then the guard of the page. */
  private async getAnswer(
    mode: Mode,
    turn: number,
    enter?: boolean | Promise<boolean>,
  ): Promise<boolean> {
    if (mode === 'edit' && !(await (enter ?? this.getEnterAnswer()))) {
      if (turn === this.sequence) this.emitDenied('enterEdit');
      return false;
    }
    // A request that was dropped asks nothing more of the page.
    if (turn !== this.sequence) return false;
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
      if (this.abort.signal.aborted) return;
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
