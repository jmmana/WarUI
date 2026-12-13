import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewEditing {
  /** false disables every editor, including beginEdit(). Default true. */
  editable?: boolean;
  /** Fields that can become editors; others never do. */
  editableFields?: string[];
  /** Editor type per field: text (default) or number. */
  editorType?: Record<string, 'text' | 'number'>;
  /** Accessible names per field; defaults to the field name. */
  fieldLabels?: Record<string, string>;
  /** Help text per field, linked with aria-describedby. */
  fieldHelp?: Record<string, string>;
  /** Gesture that opens an editor. */
  editTrigger?: 'click' | 'dblclick' | 'key' | 'api';
  /** Where Tab moves while editing; Shift+Tab goes backwards. */
  tabNavigation?: 'nextField' | 'nextItem' | 'none';
  enterKeyBehavior?: 'commit' | 'commitAndMoveDown';
}

export interface WarDataViewEditCommit {
  item: Item;
  key: Key;
  field: string;
  oldValue: unknown;
  newValue: unknown;
  changed: boolean;
}

interface EditHost extends HTMLElement {
  editing?: WarDataViewEditing;
  keyField: string;
  getItemByKey?(key: Key): unknown;
  visibleKeys(): Key[];
  updateItems(item: Item, replace?: boolean): unknown;
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
}

interface Session {
  key: Key;
  field: string;
  original: unknown;
  value: unknown;
  initial?: string;
  errors: { field: string; message: string }[];
}
const sessions = new WeakMap<object, Session>();
export const editSessionOf = (host: object): Readonly<Session> | undefined =>
  sessions.get(host);

const rowOf = (host: EditHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[role="row"][data-key="${String(key)}"]`,
  ) ?? null;

const fire = (
  host: EditHost,
  name: string,
  detail: unknown,
  cancelable = false,
): boolean =>
  host.dispatchEvent(
    new CustomEvent(`war-${name}`, {
      detail,
      cancelable,
      bubbles: true,
      composed: true,
    }),
  );

export const canEditField = (host: EditHost, field: string): boolean => {
  const options = host.editing;
  return (
    !!options &&
    options.editable !== false &&
    (options.editableFields?.includes(field) ?? false)
  );
};

/** Opens an editor on a field; false when disabled, unknown or vetoed. */
export function beginEdit(
  host: EditHost,
  key: Key,
  field?: string,
  initial?: string,
): boolean {
  const options = host.editing;
  const item = host.getItemByKey?.(key) as Item | undefined;
  if (!options || options.editable === false || !item) return false;
  if (dataViewFeatures.isBatchSaving?.(host as never)) return false;
  if (dataViewFeatures.itemState?.(host as never, key) === 'pending')
    return false;
  const target = field ?? options.editableFields?.[0];
  if (!target || !canEditField(host, target)) return false;
  const current = sessions.get(host);
  if (current && !(current.key === key && current.field === target)) {
    if (!commitEdit(host)) return false;
  } else if (current) return true;
  const detail = { item, key, field: target, value: item[target] };
  if (!fire(host, 'edit-start', detail, true)) return false;
  sessions.set(host, {
    key,
    field: target,
    original: item[target],
    value: initial ?? item[target],
    initial,
    errors: [],
  });
  host.requestUpdate();
  void host.updateComplete.then(() => {
    const input = host.shadowRoot?.querySelector<HTMLInputElement>(
      '[part="editor-input"]',
    );
    if (!input) return;
    input.focus();
    if (initial === undefined) input.select();
  });
  return true;
}

const coerce = (host: EditHost, field: string, value: unknown): unknown =>
  host.editing?.editorType?.[field] === 'number' && value !== ''
    ? Number(value)
    : value;

/** Runs every rule, async included, on the open editor; null when superseded. */
export async function validateEdit(
  host: EditHost,
): Promise<{ field: string; message: string }[] | null> {
  const session = sessions.get(host);
  const item = host.getItemByKey?.(session?.key as Key) as Item | undefined;
  if (!session || !item) return [];
  const probe = {
    ...item,
    [session.field]: coerce(host, session.field, session.value),
  };
  const errors = await dataViewFeatures.validateAll?.(host, probe, [
    session.field,
  ]);
  if (errors) {
    session.errors = errors;
    host.requestUpdate();
  }
  return errors ?? null;
}

/** Writes the editor value to the item and closes the editor. */
export function commitEdit(host: EditHost): boolean {
  const session = sessions.get(host);
  if (!session) return false;
  const item = host.getItemByKey?.(session.key) as Item | undefined;
  if (item) {
    const probe = {
      ...item,
      [session.field]: coerce(host, session.field, session.value),
    };
    session.errors =
      dataViewFeatures.validateValues?.(host, probe, [session.field]) ?? [];
    if (session.errors.length) {
      host.requestUpdate();
      return false;
    }
  }
  sessions.delete(host);
  host.requestUpdate();
  if (!item) return true;
  const newValue = coerce(host, session.field, session.value);
  const changed = !Object.is(newValue, session.original);
  if (changed)
    void host.updateItems({ ...item, [session.field]: newValue }, true);
  if (changed)
    dataViewFeatures.trackChange?.(
      host,
      session.key,
      session.field,
      session.original,
      newValue,
    );
  fire(host, 'edit-commit', {
    item,
    key: session.key,
    field: session.field,
    oldValue: session.original,
    newValue,
    changed,
  } satisfies WarDataViewEditCommit);
  dataViewFeatures.settleDraft?.(host as never, session.key, 'commit', changed);
  rowOf(host, session.key)?.focus();
  return true;
}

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
      @keydown=${(event: KeyboardEvent) => {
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
      }}
      @blur=${() => {
        if (sessions.get(host) === session) commitEdit(host);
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
