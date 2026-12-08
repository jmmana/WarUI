import type { ReactiveController } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import {
  ariaKeyShortcuts,
  detectPlatform,
  parseShortcut,
} from '../../controllers/platform.js';
import { fabSystemClock } from './fab-platform.js';
import type { WarFab } from './war-fab.js';

const PERSIST_KEY = /^[\w.:-]{1,100}$/;

/** What a FAB activation is about; passed to `actionHandler` with an abort signal. */
export interface WarFabActionContext {
  /** `primary` for the button itself, otherwise the action id. */
  id: string;
  label: string;
  source: 'primary' | 'action';
  /** Aborted when the FAB is removed or the action times out. */
  signal: AbortSignal;
}

export type WarFabActionHandler = (context: WarFabActionContext) => unknown;

export type WarFabPermissionResult =
  boolean | { allowed: boolean; reason?: string; hidden?: boolean };

export type WarFabPermissionCheck = (
  permission: string,
) => WarFabPermissionResult | Promise<WarFabPermissionResult>;

export type WarFabPermissionState = 'allowed' | 'denied' | 'pending';

/** An element `opens` can drive. */
interface Linked extends HTMLElement {
  open?: boolean;
  showModal?: () => void;
  show?: () => void;
}

type Target = Omit<WarFabActionContext, 'signal'>;

/** Activation work of the FAB: async handlers, confirm and undo, linked panels, shortcuts and permissions. */
export class FabActions implements ReactiveController {
  pending = false;
  failed: 'failed' | 'timedOut' | undefined;
  confirming: (Target & { message: string }) | undefined;
  undoable: Target | undefined;
  permission: WarFabPermissionState = 'allowed';
  permissionReason = '';
  permissionHidden = false;
  private last: Target | undefined;
  private abort: AbortController | undefined;
  private undoTimer: unknown;
  private permissionRun = 0;
  private listening = false;

  constructor(private readonly host: WarFab) {
    host.addController(this);
  }

  hostConnected(): void {
    this.listen(Boolean(this.host.shortcut));
  }

  hostDisconnected(): void {
    this.listen(false);
    this.abort?.abort();
    this.abort = undefined;
    this.pending = false;
    this.confirming = undefined;
    this.commit();
  }

  listen(on: boolean): void {
    if (on === this.listening) return;
    this.listening = on;
    const doc = this.host.ownerDocument;
    if (on) doc.addEventListener('keydown', this.handleShortcut);
    else doc.removeEventListener('keydown', this.handleShortcut);
  }

  /** The `aria-keyshortcuts` value of `shortcut`, or nothing when invalid. */
  get ariaShortcut(): string | undefined {
    const shortcut = this.host.shortcut;
    if (!shortcut) return undefined;
    try {
      return ariaKeyShortcuts(
        shortcut,
        detectPlatform(this.host.ownerDocument.defaultView),
      );
    } catch {
      return undefined;
    }
  }

  private readonly handleShortcut = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing || event.repeat) return;
    const from = event.composedPath()[0] as HTMLElement | undefined;
    if (
      from?.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(from?.tagName ?? '')
    )
      return;
    let wanted: ReturnType<typeof parseShortcut>;
    try {
      const apple =
        detectPlatform(this.host.ownerDocument.defaultView) === 'mac';
      wanted = parseShortcut(this.host.shortcut ?? '', apple);
    } catch {
      return;
    }
    const held = (
      [
        ['alt', event.altKey],
        ['ctrl', event.ctrlKey],
        ['meta', event.metaKey],
        ['shift', event.shiftKey],
      ] as const
    )
      .filter(([, down]) => down)
      .map(([name]) => name);
    // `code` keeps Latin letter shortcuts working on non-Latin layouts.
    const matches =
      event.key.toLowerCase() === wanted.key ||
      event.code === `Key${wanted.key.toUpperCase()}`;
    if (!matches || held.join('+') !== wanted.modifiers.join('+')) return;
    event.preventDefault();
    this.host.click();
  };

  /** Handles one activation: asks for confirmation when needed, then runs it. */
  activate(target: Target, confirm: unknown): void {
    this.failed = undefined;
    this.commit();
    if (typeof confirm === 'string' && confirm.trim()) {
      this.confirming = { ...target, message: confirm.trim() };
      this.host.requestUpdate();
      return;
    }
    this.run(target);
  }

  answer(yes: boolean): void {
    const asked = this.confirming;
    if (!asked) return;
    this.confirming = undefined;
    this.host.requestUpdate();
    const target = { id: asked.id, label: asked.label, source: asked.source };
    if (!yes) {
      this.host.emitFab('cancel', target);
      return;
    }
    this.host.emitFab('confirmed', target);
    this.run(target);
  }

  retry(): void {
    if (this.failed && this.last) this.run(this.last);
  }

  private run(target: Target): void {
    if (this.pending) return;
    this.last = target;
    this.failed = undefined;
    if (target.source === 'primary' && this.host.opens) this.openLinked();
    const handler = this.host.actionHandler;
    if (!handler) {
      this.succeed(target);
      return;
    }
    const abort = (this.abort = new AbortController());
    let result: unknown;
    try {
      result = handler({ ...target, signal: abort.signal });
    } catch (error) {
      this.fail(target, 'failed', error);
      return;
    }
    if (!isThenable(result)) {
      this.succeed(target);
      return;
    }
    this.pending = true;
    this.host.announceKey('working', {}, 'verbose');
    this.host.requestUpdate();
    let timer: unknown;
    const clock = this.host.clock ?? fabSystemClock;
    const limit = Number(this.host.actionTimeout);
    const settle = (): boolean => {
      clock.clearTimeout(timer);
      if (abort !== this.abort || abort.signal.aborted) return false;
      this.abort = undefined;
      this.pending = false;
      this.host.requestUpdate();
      return true;
    };
    if (limit > 0)
      timer = clock.setTimeout(() => {
        if (!settle()) return;
        abort.abort();
        this.fail(target, 'timedOut', new Error('timeout'));
      }, limit);
    void Promise.resolve(result).then(
      () => {
        if (settle()) this.succeed(target);
      },
      (error: unknown) => {
        if (settle()) this.fail(target, 'failed', error);
      },
    );
  }

  private succeed(target: Target): void {
    this.host.emitFab('action-success', target);
    if (this.host.actionHandler)
      this.host.announceKey('done', { label: target.label }, 'verbose');
    const ms = Number(this.host.undo);
    if (ms > 0) {
      this.undoable = target;
      this.undoTimer = (this.host.clock ?? fabSystemClock).setTimeout(
        () => this.commit(),
        Math.min(ms, 60000),
      );
    }
    this.host.requestUpdate();
  }

  private fail(
    target: Target,
    kind: 'failed' | 'timedOut',
    error: unknown,
  ): void {
    this.failed = kind;
    this.host.emitFab('action-error', { ...target, error, kind });
    this.host.announceKey(kind, { label: target.label });
    this.host.requestUpdate();
  }

  /** Ends the undo window: the action is final. */
  commit(): void {
    (this.host.clock ?? fabSystemClock).clearTimeout(this.undoTimer);
    const target = this.undoable;
    if (!target) return;
    this.undoable = undefined;
    this.host.emitFab('commit', target);
    this.host.requestUpdate();
  }

  undo(): boolean {
    (this.host.clock ?? fabSystemClock).clearTimeout(this.undoTimer);
    const target = this.undoable;
    if (!target) return false;
    this.undoable = undefined;
    this.host.emitFab('undo', target);
    this.host.announceKey('undone', { label: target.label });
    this.host.requestUpdate();
    return true;
  }

  private openLinked(): void {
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

  private openStorageKey(): string | undefined {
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

function isThenable<T = unknown>(value: unknown): value is Promise<T> {
  return typeof (value as PromiseLike<T> | null)?.then === 'function';
}
