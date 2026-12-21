import { parseShortcut, detectPlatform } from '../../controllers/platform.js';
import { fabSystemClock } from './fab-platform.js';
import { type Target } from './fab-actions-base-state.js';
import { isThenable } from '../../functions/misc/is-thenable.js';
import { FabActionsStateBase } from './fab-actions-base-state.js';


/** Holds the shortcut handling, action running, confirmation and undo of the fab actions controller. */
export abstract class FabActionsRunBase extends FabActionsStateBase {

  /** Implemented by a later class of the chain. */
  protected abstract openLinked(): void;
  protected override readonly handleShortcut = (event: KeyboardEvent): void => {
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
  applyItemActivation(target: Target, confirm: unknown): void {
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


  protected run(target: Target): void {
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
    this.handleActionResult(abort, target, result);
  }


  /** Waits for an action result, applying the action timeout and settling the pending state. */
  private handleActionResult(abort: AbortController, target: Target, result: PromiseLike<unknown>) {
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
      }
    );
  }

  protected succeed(target: Target): void {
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


  protected fail(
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
  override commit(): void {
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
}
