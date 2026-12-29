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

interface Session {
  readonly core: Core;
  editing?: Editing | undefined;
  pressed?: Reason | undefined;
  /** Set by `endEdit`, and wins over the key it sends. */
  forced?: Reason | undefined;
}

const KEYS: Readonly<Record<string, Reason>> = {
  Escape: 'cancel',
  Enter: 'commit',
  Tab: 'tab',
};

const getRow = (node: EventTarget | null): HTMLElement | null =>
  (node as Element | null)?.closest?.('[data-row]') ?? null;

function closeEditing(session: Session, reason: Reason): void {
  const { editing, forced } = session;
  if (!editing) return;
  session.editing = undefined;
  session.core.emitter.emit('editEnd', {
    path: editing.path,
    reason: forced ?? reason,
    committed: editing.committed,
    source: forced ? 'api' : 'user',
  });
}

/** Ends with the key pressed, else because the focus left. */
function closeByFocus(session: Session): void {
  closeEditing(session, session.pressed ?? 'blur');
  session.pressed = undefined;
}

function handleFocusIn(session: Session, from: HTMLElement): void {
  const { core } = session;
  const row = getRow(from);
  // The row itself and its name are not an editor.
  if (!row || from === row || !from.closest('[part="value"]')) return;
  const id = row.dataset.row!;
  if (session.editing?.id === id) return;
  closeByFocus(session);
  const path = core.format(JSON.parse(id) as string[]);
  const start = core.emitter.emit('editStart', { path, reason: 'focus' });
  if (start.defaultPrevented) return row.focus();
  session.editing = { id, path, committed: false };
}

function handleFocusOut(session: Session, next: EventTarget | null): void {
  // A popup of the editor belongs to its row.
  const isInside = getRow(next)?.dataset.row === session.editing?.id;
  if (isInside && (next as Element).closest('[part="value"]')) return;
  closeByFocus(session);
}

function setCommitted({ editing }: Session, key: string): void {
  if (editing && (JSON.parse(editing.id) as string[]).join('.') === key)
    editing.committed = true;
}

function handleEditors(session: Session): void {
  const { grid } = session.core;
  const root = grid.renderRoot;
  root.addEventListener('focusin', (event) =>
    handleFocusIn(session, event.target as HTMLElement),
  );
  root.addEventListener('focusout', (event) =>
    handleFocusOut(session, (event as FocusEvent).relatedTarget),
  );
  root.addEventListener(
    'keydown',
    (event) => (session.pressed = KEYS[(event as KeyboardEvent).key]),
    true,
  );
  root.addEventListener(
    'pointerdown',
    () => (session.pressed = undefined),
    true,
  );
  grid.addEventListener('war-value-change', (event) =>
    setCommitted(session, (event as CustomEvent<{ key: string }>).detail.key),
  );
  session.core.add({
    drawn: () => {
      const id = session.editing?.id;
      if (id && !session.core.element(id)) closeEditing(session, 'blur');
    },
    destroyed: () => closeEditing(session, 'api'),
  });
}

/** Closes the editor; `false` drops what was typed. */
function closeEditor(session: Session, commit: boolean, reason: Reason): void {
  const { core, editing } = session;
  if (!editing) return;
  const row = core.element(editing.id);
  const active = (core.grid.renderRoot as ShadowRoot).activeElement;
  session.forced = reason;
  if (!commit)
    active?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
  row?.focus();
  closeEditing(session, reason);
  session.forced = undefined;
}

/** `beginEdit`, `endEdit` and the two editing events. */
export function createEditing(
  core: Core,
  { focusProperty }: ReturnType<typeof createNavigation>,
) {
  const session: Session = { core };
  handleEditors(session);
  return {
    beginEdit: async (path: string): Promise<boolean> =>
      (await focusProperty(path, { edit: true })) && Boolean(session.editing),
    endEdit: (commit = true, reason: Reason = 'api'): void =>
      closeEditor(session, commit, reason),
    isEditing: (): boolean => Boolean(session.editing),
  };
}
