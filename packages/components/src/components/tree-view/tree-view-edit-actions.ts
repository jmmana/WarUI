/** What typing, the keys and losing the focus do to the open editor. */
import {
  handleValueChange,
  loadAsyncCheck,
  closeCheck,
} from './tree-view-edit-check.js';
import { resolveCommit, type CommitContext } from './tree-view-edit-commit.js';
import { getEditorControl } from './tree-view-edit-dom.js';
import { getNextEditable } from './tree-view-edit-rows.js';
import type { EditSession } from './tree-view-edit-session.js';
import type { WarTreeEditEndReason } from './tree-view-edit-types.js';
import type { EditorActions } from './tree-view-edit-view.js';

export interface ActionContext extends CommitContext {
  start(key: string, options: { trigger: string }): Promise<boolean>;
}

const FOCUSABLE = 'input, select, textarea, button, [tabindex]';

export class EditorEvents implements EditorActions {
  constructor(private readonly context: ActionContext) {}

  input(value: string): void {
    const session = this.context.getSession();
    if (!session || session.isSaving) return;
    session.value = value;
    this.context.host.requestUpdate();
    if (session.isComposing) return;
    this.context.host.emitEvent('edit-value-change', {
      ...this.context.getDetail(session),
      value,
    });
    if (this.context.host.validateOn === 'change')
      handleValueChange(this.context, session, value);
    else {
      closeCheck(session);
      this.context.setError(session, undefined);
    }
  }

  compose(isComposing: boolean, value: string): void {
    const session = this.context.getSession();
    if (!session) return;
    session.isComposing = isComposing;
    // The composed text is checked and reported once, when it is complete.
    if (!isComposing) this.input(value);
  }

  commit(reason: WarTreeEditEndReason = 'enter'): void {
    const session = this.context.getSession();
    if (session) void resolveCommit(this.context, session, reason);
  }

  keydown(event: KeyboardEvent): void {
    // The editor keeps its keys: no tree movement, no closing of a dialog.
    event.stopPropagation();
    const session = this.context.getSession();
    if (!session || event.defaultPrevented) return;
    if (session.isComposing || event.isComposing || event.keyCode === 229)
      return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (session.isSaving) session.abort?.abort();
      this.context.cancel(session, 'escape');
    } else if (event.key === 'Enter') {
      // A button of the editor keeps its own Enter.
      if ((event.target as Element).closest('button')) return;
      event.preventDefault();
      if (!session.isSaving && !event.repeat) this.commit('enter');
    } else if (event.key === 'Tab') void this.#handleTab(event, session);
  }

  async #handleTab(event: KeyboardEvent, session: EditSession): Promise<void> {
    const action = this.context.host.tabAction;
    if (action === 'none') return this.#handleTabInside(event);
    event.preventDefault();
    const next =
      action === 'commit-and-edit-next'
        ? getNextEditable(
            this.context.host,
            session.key,
            event.shiftKey ? -1 : 1,
          )
        : undefined;
    if (session.isSaving) return;
    if (!(await resolveCommit(this.context, session, 'tab'))) return;
    if (next !== undefined) await this.context.start(next, { trigger: 'tab' });
  }

  /** A template with several controls: Tab goes round them. */
  #handleTabInside(event: KeyboardEvent): void {
    const editor = (event.currentTarget ?? event.target) as Element;
    const list = [...editor.querySelectorAll<HTMLElement>(FOCUSABLE)];
    if (list.length < 2) return;
    const edge = event.shiftKey ? list[0] : list.at(-1);
    if (event.target !== edge) return;
    event.preventDefault();
    (event.shiftKey ? list.at(-1) : list[0])!.focus();
  }

  blur(event: FocusEvent): void {
    const session = this.context.getSession();
    const editor = event.currentTarget as Element;
    const next = event.relatedTarget as Element | null;
    if (!session || (next && editor.contains(next))) return;
    if (next?.closest('[data-war-editor-popup]')) return;
    queueMicrotask(() => {
      if (this.context.getSession() !== session || !editor.isConnected) return;
      // Another window or tab took the focus: the editor still has it.
      const active = this.context.host.shadowRoot?.activeElement;
      if (active && editor.contains(active)) return;
      if (session.isSaving || this.context.host.blurAction === 'keep-open')
        return;
      if (this.context.host.blurAction === 'cancel')
        this.context.cancel(session, 'blur');
      else this.commit('blur');
    });
  }

  retry(): void {
    const session = this.context.getSession();
    if (!session) return;
    this.context.setError(session, undefined);
    void loadAsyncCheck(this.context, session, session.value);
    getEditorControl(this.context.host)?.focus();
  }

  fail(error: unknown): void {
    console.error(error);
  }

  cancel(): void {
    const session = this.context.getSession();
    if (session) this.context.cancel(session, 'escape');
  }
}
