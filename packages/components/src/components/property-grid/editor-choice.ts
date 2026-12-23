/** Which editor a row gets, and why. */
import { devWarn } from '../../base/dev-warn.js';
import { getState } from './grid-state.js';
import type { WarPropertyEditor } from './property-grid-types.js';
import type { PropertyRow } from './property-row.js';
import type { GridContext } from './features/grid.js';

export interface EditorChoice {
  /** A built-in editor, a registered name, `custom` or `readonly`. */
  readonly name: string;
  readonly source: 'explicit' | 'type';
  readonly custom?: WarPropertyEditor;
}

/** The types each built-in editor can write. */
const BUILT_IN: Readonly<Record<string, string>> = {
  text: 'text string number color date multiline',
  multiline: 'text string multiline',
  number: 'number',
  spinner: 'number',
  slider: 'number',
  checkbox: 'boolean',
  select: 'select enum text string number boolean',
  combo: 'text string number select enum',
  radio: 'select enum text string number boolean',
  segmented: 'select enum text string number boolean',
  color: 'color text string',
  date: 'date text string',
};

/** The editor of each type that does not go by its own name. */
const BY_TYPE: Readonly<Record<string, string>> = {
  string: 'text',
  boolean: 'checkbox',
  enum: 'select',
};

const SHOWN = 'object array map set opaque';

const getRegistered = (
  context: GridContext,
  name: string,
): (WarPropertyEditor & { types?: readonly string[] }) | undefined => {
  const { editors } = context.host;
  return editors && Object.hasOwn(editors, name) ? editors[name] : undefined;
};

/** Says a problem once per row. */
function applyWarning(
  context: GridContext,
  row: PropertyRow,
  code: string,
  message: string,
): void {
  const state = getState(context.host);
  const id = `${code} ${row.id}`;
  if (state.warned.has(id)) return;
  state.warned.add(id);
  devWarn(context.host.localName, message);
  const diagnostic = { code, message, path: row.path };
  queueMicrotask(() => context.host.onDiagnostic?.(diagnostic));
}

/** What the type of a row asks for. */
function getTypeChoice(context: GridContext, row: PropertyRow): EditorChoice {
  const { type } = row;
  const source = 'type';
  const custom = getRegistered(context, type);
  if (custom) return { name: type, source, custom };
  let name = BY_TYPE[type] ?? type;
  // A long list, or one that also takes other values, can be typed in.
  const { allowCustomValue, options } = row.descriptor;
  if (name === 'select' && (allowCustomValue || (options?.length ?? 0) > 500))
    name = 'combo';
  if (Object.hasOwn(BUILT_IN, name) || SHOWN.split(' ').includes(type))
    return { name, source };
  applyWarning(
    context,
    row,
    'unknown-type',
    `No editor for the type "${type}" of "${row.label}"; it is read-only.`,
  );
  return { name: 'readonly', source };
}

/** The editor the descriptor names, when it exists and suits the type. */
function getNamedChoice(
  context: GridContext,
  row: PropertyRow,
  name: string,
): EditorChoice | undefined {
  const custom = getRegistered(context, name);
  const builtIn = Object.hasOwn(BUILT_IN, name) ? BUILT_IN[name] : undefined;
  if (!custom && builtIn === undefined) {
    applyWarning(context, row, 'unknown-editor', `No editor "${name}".`);
    return undefined;
  }
  const types = custom ? custom.types : builtIn!.split(' ');
  if (types && !types.includes(row.type)) {
    applyWarning(
      context,
      row,
      'incompatible-editor',
      `The editor "${name}" cannot edit the type "${row.type}".`,
    );
    return undefined;
  }
  return { name, source: 'explicit', custom };
}

/** Emits `war-editor-resolved` when a row gets another editor. */
function emitResolved(
  context: GridContext,
  row: PropertyRow,
  { name, source }: EditorChoice,
): void {
  const { resolved } = getState(context.host);
  const next = `${source} ${name}`;
  if (resolved.get(row.id) === next) return;
  resolved.set(row.id, next);
  const detail = { key: row.path.join('.'), editorName: name, source };
  queueMicrotask(() => context.emit('editor-resolved', detail));
}

/** The editor of a row: the one named, else the one of its type. */
export function getEditorChoice(
  context: GridContext,
  row: PropertyRow,
): EditorChoice {
  const asked = row.descriptor.editor;
  const choice: EditorChoice =
    typeof asked === 'function'
      ? { name: 'custom', source: 'explicit', custom: asked }
      : ((asked ? getNamedChoice(context, row, asked) : undefined) ??
        getTypeChoice(context, row));
  emitResolved(context, row, choice);
  return choice;
}
