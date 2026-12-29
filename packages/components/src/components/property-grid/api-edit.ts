/** `editStart` and `editEnd`, from the focus of the editors (F22). */
import type { Core } from './api-core.js';
import type { WarPropertyEditEndEvent } from './api-event-types.js';
import type { createNavigation } from './api-navigate.js';

type Reason = WarPropertyEditEndEvent['reason'];

interface Editing {
  readonly id: string;
  readonly path: string;
  committed: boolean;
}

const KEYS: Readonly<Record<string, Reason>> = {
  Escape: 'cancel',
  Enter: 'commit',
  Tab: 'tab',
};

const getRow = (node: EventTarget | null): HTMLElement | null =>
  (node as Element | null)?.closest?.('[data-row]') ?? null;

export function createEditing(
  core: Core,
  { focusProperty }: ReturnType<typeof createNavigation>,
) {
  const { grid, emitter } = core;
  let editing: Editing | undefined;
  let pressed: Reason | undefined;
  /** Set by `endEdit`, and wins over the key it sends. */
  let forced: Reason | undefined;

  function end(reason: Reason): void {
    if (!editing) return;
    const { path, committed } = editing;
    editing = undefined;
    emitter.emit('editEnd', {
      path,
      reason: forced ?? reason,
      committed,
      source: forced ? 'api' : 'user',
    });
  }

  function onFocusIn(event: Event): void {
    const from = event.target as HTMLElement;
    const row = getRow(from);
    // The row itself and its name are not an editor.
    if (!row || from === row || !from.closest('[part="value"]')) return;
    const id = row.dataset.row!;
    if (editing?.id === id) return;
    end(pressed ?? 'blur');
    pressed = undefined;
    const path = core.format(JSON.parse(id) as string[]);
    const start = emitter.emit('editStart', { path, reason: 'focus' });
    if (start.defaultPrevented) return row.focus();
    editing = { id, path, committed: false };
  }

  function onFocusOut(event: FocusEvent): void {
    // A popup of the editor belongs to its row.
    if (getRow(event.relatedTarget)?.dataset.row === editing?.id) {
      const next = event.relatedTarget as Element;
      if (next.closest('[part="value"]')) return;
    }
    end(pressed ?? 'blur');
    pressed = undefined;
  }

  const onKey = (event: Event) => {
    pressed = KEYS[(event as KeyboardEvent).key];
  };

  const onChange = (event: Event) => {
    const { key } = (event as CustomEvent<{ key: string }>).detail;
    if (editing && JSON.parse(editing.id).join('.') === key)
      editing.committed = true;
  };

  const root = grid.renderRoot;
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut as EventListener);
  root.addEventListener('keydown', onKey, true);
  root.addEventListener('pointerdown', () => (pressed = undefined), true);
  grid.addEventListener('war-value-change', onChange);
  core.add({
    drawn: () => {
      if (editing && !core.element(editing.id)) end('blur');
    },
    destroyed: () => end('api'),
  });

  /** Closes the editor; `false` drops what was typed. */
  function endEdit(commit = true, reason: Reason = 'api'): void {
    if (!editing) return;
    const row = core.element(editing.id);
    const active = (root as ShadowRoot).activeElement;
    forced = reason;
    if (!commit)
      active?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
    row?.focus();
    end(reason);
    forced = undefined;
  }

  return {
    beginEdit: async (path: string): Promise<boolean> =>
      (await focusProperty(path, { edit: true })) && Boolean(editing),
    endEdit,
    isEditing: (): boolean => Boolean(editing),
  };
}
