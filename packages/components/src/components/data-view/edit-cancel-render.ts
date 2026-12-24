import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { type TemplateResult, nothing, html } from 'lit';
import { type EditHost, sessions, fire, rowOf, type Session, commitEdit, beginEdit, type Key, type Item, coerce, validateEdit } from './edit-commit.js';
import type { WarDataViewEditing } from './edit.js';

/** Discards the editor and keeps the original value. */
export function cancelEdit(host: EditHost): boolean {
  const session = sessions.get(host);
  if (!session) return false;
  sessions.delete(host);
  host.requestUpdate();
  fire(host, 'edit-cancel', {
    key: session.key,
    field: session.field,
    value: session.original,
  });
  dataViewFeatures.settleDraft?.(host as never, session.key, 'cancel');
  rowOf(host, session.key)?.focus();
  return true;
}


/** Commits, then opens the next editor; leaves edit mode past the end. */
function tabFrom(
  host: EditHost,
  session: Session,
  step: 1 | -1,
  mode: 'nextField' | 'nextItem',
): void {
  const fields = host.editing?.editableFields ?? [];
  const order = host.visibleKeys();
  if (!commitEdit(host)) return;
  let itemAt = order.indexOf(session.key);
  let fieldAt = fields.indexOf(session.field);
  if (mode === 'nextItem') itemAt += step;
  else {
    fieldAt += step;
    if (fieldAt < 0 || fieldAt >= fields.length) {
      itemAt += step;
      fieldAt = step > 0 ? 0 : fields.length - 1;
    }
  }
  const next = order[itemAt];
  const field = fields[fieldAt];
  if (next !== undefined && field !== undefined) beginEdit(host, next, field);
}


/** The editor shown inside the row being edited. */
export function renderEditor(
  host: EditHost,
  key: Key,
): TemplateResult | typeof nothing {
  const session = sessions.get(host);
  if (!session || session.key !== key) return nothing;
  const options = host.editing!;
  const label = options.fieldLabels?.[session.field] ?? session.field;
  const help = options.fieldHelp?.[session.field];
  const helpId = `war-edit-help-${String(key)}`;
  const errorId = `war-edit-error-${String(key)}`;
  return html`<div role="gridcell" part="editor">
    <input
      part="editor-input"
      type=${options.editorType?.[session.field] === 'number' ? 'number' : 'text'}
      aria-label=${label}
      aria-invalid=${session.errors.length ? 'true' : 'false'}
      aria-describedby=${session.errors.length ? errorId : help ? helpId : ''}
      .value=${String((session.value as string) ?? '')}
      @input=${(event: Event) => {
        session.value = (event.target as HTMLInputElement).value;
        if (options.validateOn === 'input') {
          const item = host.getItemByKey?.(key) as Item;
          session.errors =
            dataViewFeatures.validateValues?.(
              host,
              {
                ...item,
                [session.field]: coerce(host, session.field, session.value),
              },
              [session.field],
            ) ?? [];
          host.requestUpdate();
        }
      }}
      @click=${(event: Event) => event.stopPropagation()}
      @dblclick=${(event: Event) => event.stopPropagation()}
      @keydown=${applyRenderEditor(session, host, options)}
      @blur=${() => {
        // A virtual list that moves the row to redraw around it is not the user leaving the field.
        if (sessions.get(host) === session && !dataViewFeatures.isMovingRow?.(host)) commitEdit(host);
      }}
    />${
      session.errors.length
        ? html`<span id=${errorId} role="alert" part="editor-error"
            >${session.errors[0]!.message}</span
          >`
        : nothing
    }${help ? html`<span id=${helpId} part="editor-help">${help}</span>` : nothing}
  </div>`;
}


/** Applies render editor for renderEditor. */
function applyRenderEditor(session: Session, host: EditHost, options: WarDataViewEditing) {
  return (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      const { key: at, field } = session;
      if (!commitEdit(host)) return;
      if (options.enterKeyBehavior === 'commitAndMoveDown') {
        const order = host.visibleKeys();
        const next = order[order.indexOf(at) + 1];
        if (next !== undefined) beginEdit(host, next, field);
      }
    } else if (event.key === 'Tab') {
      const mode = options.tabNavigation ?? 'none';
      if (mode === 'none') return;
      event.preventDefault();
      tabFrom(host, session, event.shiftKey ? -1 : 1, mode);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelEdit(host);
    }
  };
}

/** Row click: opens an editor on the clicked field (or the first one). */
export function editClick(host: EditHost, key: Key, event: MouseEvent): void {
  const trigger = host.editing?.editTrigger ?? 'click';
  if (trigger !== 'click') return;
  const field = event
    .composedPath()
    .map((node) => (node as HTMLElement).dataset?.field)
    .find((value) => value);
  beginEdit(host, key, field);
}


/** Row double-click opens the editor when that is the trigger. */
export function editDblClick(
  host: EditHost,
  key: Key,
  event: MouseEvent,
): void {
  if (host.editing?.editTrigger !== 'dblclick') return;
  const interactive = event
    .composedPath()
    .some((node) =>
      ['A', 'INPUT', 'BUTTON'].includes((node as HTMLElement).tagName),
    );
  if (interactive) return;
  const field = event
    .composedPath()
    .map((node) => (node as HTMLElement).dataset?.field)
    .find((value) => value);
  beginEdit(host, key, field);
}


/** F2 is the documented edit shortcut when keys can open editors. */
export const editShortcut = (host: EditHost): string | undefined =>
  host.editing?.editTrigger === 'api' ? undefined : 'F2';


/** Row keydown: F2 or Enter opens the editor. True when consumed. */
export function editKeydown(
  host: EditHost,
  event: KeyboardEvent,
  key: Key,
): boolean {
  if (dataViewFeatures.deleteKeydown?.(host as never, event, key)) return true;
  const trigger = host.editing?.editTrigger ?? 'click';
  if (trigger === 'api' || event.isComposing) return false;
  if (event.key === 'F2' || (event.key === 'Enter' && trigger === 'key')) {
    event.preventDefault();
    return beginEdit(host, key);
  }
  if (
    trigger === 'key' &&
    event.key.length === 1 &&
    event.key !== ' ' &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    event.preventDefault();
    return beginEdit(host, key, undefined, event.key);
  }
  return false;
}


registerDataViewFeatures({
  beginEdit: beginEdit,
  validateEdit: validateEdit,
  editErrors: ((host: EditHost) => sessions.get(host)?.errors ?? []) as never,
  commitEdit: commitEdit,
  cancelEdit: cancelEdit,
  renderEditor: renderEditor,
  editClick: editClick,
  editDblClick: editDblClick,
  editShortcut: editShortcut,
  editKeydown: editKeydown,
});
