import { dataViewFeatures } from './features.js';
import { isSameValue } from './editequal.js';

export type Key = string | number;

export type Item = Record<string, unknown>;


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


export interface EditHost extends HTMLElement {
  editing?: WarDataViewEditing;
  keyField: string;
  getItemByKey?(key: Key): unknown;
  visibleKeys(): Key[];
  updateItems(item: Item, replace?: boolean): unknown;
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
}


export interface Session {
  key: Key;
  field: string;
  original: unknown;
  value: unknown;
  initial?: string;
  errors: { field: string; message: string }[];
  /** Set once the async validator passed this value; `undefined` is a value too. */
  passed?: { value: unknown };
}

export const sessions = new WeakMap<object, Session>();

export const editSessionOf = (host: object): Readonly<Session> | undefined =>
  sessions.get(host);


export const rowOf = (host: EditHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${String(key)}"]`,
  ) ?? null;


export const fire = (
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
function handleEditBegin(
  host: EditHost,
  key: Key,
  field?: string,
  initial?: string,
): boolean {
  const options = host.editing;
  const item = host.getItemByKey?.(key) as Item | undefined;
  if (!options || options.editable === false || !item) return false;
  if (dataViewFeatures.isBatchSaving?.(host)) return false;
  if (dataViewFeatures.itemState?.(host, key) === 'pending') return false;
  const target = field ?? options.editableFields?.[0];
  if (!target || !canEditField(host, target)) return false;
  const current = sessions.get(host);
  if (current && !(current.key === key && current.field === target)) {
    if (!applyEditCommit(host)) return false;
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


export const coerce = (host: EditHost, field: string, value: unknown): unknown =>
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


/** Commits once the async validator passes the value still in the editor. */
function applyAfterCheck(host: EditHost, session: Session): void {
  const value = session.value;
  void validateEdit(host).then((errors) => {
    if (!errors || errors.length || sessions.get(host) !== session || !Object.is(session.value, value)) return;
    session.passed = { value };
    applyEditCommit(host);
  });
}

/** Writes the editor value to the item and closes the editor. */
function applyEditCommit(host: EditHost): boolean {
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
  if (item && (host.editing?.asyncValidator || dataViewFeatures.hasAsyncRule?.(host)) && !(session.passed && Object.is(session.passed.value, session.value))) {
    applyAfterCheck(host, session);
    return false;
  }
  sessions.delete(host);
  host.requestUpdate();
  if (!item) return true;
  const newValue = coerce(host, session.field, session.value);
  const changed = !isSameValue(host.editing, newValue, session.original);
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

export { applyEditCommit as commitEdit };

export { handleEditBegin as beginEdit };
