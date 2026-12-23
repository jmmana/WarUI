import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { ReactiveController } from 'lit';
import { type Linked, type WarFabPermissionResult, type WarFabPermissionCheck, PERSIST_KEY } from './fab-actions-base-state.js';
import { isThenable } from '../../functions/misc/is-thenable.js';
import { FabActionsRunBase } from './fab-actions-base-run.js';


/** Activation work of the FAB: async handlers, confirm and undo, linked panels, shortcuts and permissions. */
export class FabActions extends FabActionsRunBase implements ReactiveController {
  protected override openLinked(): void {
    const id = this.host.opens ?? '';
    const root = this.host.getRootNode() as Document | ShadowRoot;
    const target: Linked | null =
      root.getElementById?.(id) ?? this.host.ownerDocument.getElementById(id);
    if (!target) {
      devWarn('war-fab', `opens="${id}" matches no element.`, isDevMode());
      this.host.emitFab('target-missing', { id });
      return;
    }
    const restore = (event: Event) => {
      if (event.target !== target) return;
      if (event.type === 'toggle' && (event as ToggleEvent).newState === 'open')
        return;
      for (const type of ['close', 'toggle', 'war-close'])
        target.removeEventListener(type, restore);
      if (this.host.isConnected) this.host.focus();
    };
    for (const type of ['close', 'toggle', 'war-close'])
      target.addEventListener(type, restore);
    if (typeof target.showModal === 'function') {
      if (!target.open) target.showModal();
    } else if (target.hasAttribute('popover')) target.showPopover?.();
    else if (typeof target.show === 'function') target.show();
    else target.open = true;
  }


  /** Asks the host application whether the FAB may be used. */
  checkPermission(): void {
    const run = ++this.permissionRun;
    const name = this.host.permission;
    const apply = (result: WarFabPermissionResult) => {
      if (run !== this.permissionRun) return;
      const detail =
        typeof result === 'object' && result !== null
          ? result
          : { allowed: result === true };
      this.permission = detail.allowed === true ? 'allowed' : 'denied';
      this.permissionReason = detail.reason ?? '';
      this.permissionHidden =
        this.permission === 'denied' && detail.hidden === true;
      this.host.requestUpdate();
    };
    if (!name) return apply(true);
    let result: ReturnType<WarFabPermissionCheck>;
    try {
      // A permission without a resolver is denied: failing closed is safe.
      result = this.host.checkPermission?.(name) ?? false;
    } catch {
      return apply(false);
    }
    if (!isThenable(result)) return apply(result);
    this.permission = 'pending';
    this.permissionHidden = false;
    this.host.requestUpdate();
    void result.then(apply, () => apply(false));
  }


  protected openStorageKey(): string | undefined {
    const key = this.host.persistKey;
    return key && PERSIST_KEY.test(key) ? `war-fab:${key}:open` : undefined;
  }


  restoreOpen(): void {
    const key = this.openStorageKey();
    if (!key) return;
    try {
      const stored =
        this.host.ownerDocument.defaultView?.localStorage.getItem(key);
      if (stored === '1') this.host.open = true;
    } catch {
      // Storage may be blocked (private mode); persistence is optional.
    }
  }


  saveOpen(): void {
    const key = this.openStorageKey();
    if (!key) return;
    try {
      const storage = this.host.ownerDocument.defaultView?.localStorage;
      if (this.host.open) storage?.setItem(key, '1');
      else storage?.removeItem(key);
    } catch {
      // Storage may be blocked or full.
    }
  }
}


