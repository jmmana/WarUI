/** The value store of a form: what was declared, what is typed, what changed. */
import { isSameByRules } from './form-compare.js';
import { createFormCopy, isSameFormData } from './form-data.js';
import {
  getFieldValue,
  setFieldValue,
  type FormFieldGroup,
} from './form-fields.js';
import {
  getStartPath,
  isRemovedItem,
  updateListKeys,
  type FormLists,
} from './form-list-keys.js';
import {
  getFormPathValue,
  parseCanonicalPath,
  setFormPathValue,
} from './form-path.js';
import type { WarFormFieldOptions } from './form-option-types.js';
import type { WarFormValues } from './form-types.js';
import type { WarForm } from './war-form.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';

export class FormValues {
  current: WarFormValues = {};
  initial: WarFormValues = {};
  /** What each field held when it appeared, for fields without an initial value. */
  readonly defaults = new Map<string, unknown>();
  readonly touched = new Set<string>();

  /** The keys of the lists the page edits with `fieldArray()`. */
  readonly lists: FormLists = new Map();
  /** The starting values as the page declared them. */
  #declared: WarFormValues = {};

  constructor(readonly host?: WarForm) {}

  /** The rules of a field; `items[].name` covers every item. */
  getRule(path: string): WarFormFieldOptions | undefined {
    const fields = this.host?.fields;
    return fields?.[path] ?? fields?.[path.replace(/\[\d+\]/g, '[]')];
  }

  /** Deep equality with the comparisons of the fields. */
  isSame(now: unknown, start: unknown, path = ''): boolean {
    const host = this.host;
    if (!host?.isEqual && !host?.fields) return isSameFormData(now, start);
    return isSameByRules(now, start, path, (at) => {
      const own = this.getRule(at)?.isEqual;
      return own ?? (this.defaults.has(at) ? host.isEqual : undefined);
    });
  }

  /** The lists that match items by identity; none when they match by index. */
  get matchedLists(): FormLists {
    return this.host?.arrayDirtyMode === 'index' ? new Map() : this.lists;
  }

  /** Where the item of a path started; undefined when it was added later. */
  getStart(path: string): string | undefined {
    return getStartPath(this.matchedLists, path);
  }

  /** What a field shows, turned into what the form holds. */
  read(group: FormFieldGroup): { value: unknown; isFailed?: boolean } {
    const raw = getFieldValue(group);
    const parse = this.getRule(group.path)?.parse;
    if (!parse) return { value: raw };
    let value: unknown;
    try {
      value = parse(raw);
    } catch {
      value = undefined;
    }
    const isFailed = (value === undefined && raw !== '') || Number.isNaN(value);
    return { value, isFailed };
  }

  /** Shows a held value in a field. */
  write(group: FormFieldGroup, value: unknown): void {
    const format = this.getRule(group.path)?.format;
    setFieldValue(group, format && value !== undefined ? format(value) : value);
  }

  /** Registers a field: a known value is shown in it, otherwise its own is taken. */
  register(group: FormFieldGroup): void {
    const { path } = group;
    const from = this.getStart(path);
    const declared = from && getFormPathValue(this.#declared, from);
    // A field with a starting value was shown it early: its default is empty.
    if (!this.defaults.has(path))
      this.defaults.set(
        path,
        declared === undefined
          ? createFormCopy(this.read(group).value)
          : createEmptyValue(declared),
      );
    if (
      from !== undefined &&
      getFormPathValue(this.initial, from) === undefined
    )
      setFormPathValue(
        this.initial,
        from,
        createFormCopy(
          getFormPathValue(this.#declared, from) ?? this.defaults.get(path),
        ),
      );
    if (getFormPathValue(this.current, path) === undefined)
      setFormPathValue(
        this.current,
        path,
        createFormCopy(this.getInitial(path)),
      );
    this.write(group, getFormPathValue(this.current, path));
  }

  /** What a field started with; a field of an added item starts empty. */
  getInitial(path: string): unknown {
    const from = this.getStart(path);
    return from === undefined
      ? this.defaults.get(path)
      : getFormPathValue(this.initial, from);
  }

  /** Makes `declared` the new starting point: values, dirty and touched start over. */
  rebase(declared: unknown): void {
    this.initial = isPlainObject(declared) ? createFormCopy(declared) : {};
    this.#declared = createFormCopy(this.initial);
    updateListKeys(this.lists, this.initial);
    for (const [path, value] of this.defaults)
      if (
        !isRemovedItem(this.lists, path) &&
        getFormPathValue(this.initial, path) === undefined
      )
        setFormPathValue(this.initial, path, createFormCopy(value));
    this.current = createFormCopy(this.initial);
    this.touched.clear();
  }

  /** Stores a value; true when it differs from the one held. */
  set(path: string, value: unknown): boolean {
    if (isSameFormData(getFormPathValue(this.current, path), value))
      return false;
    return setFormPathValue(this.current, path, createFormCopy(value));
  }

  get isDirty(): boolean {
    return !this.isSame(this.current, this.initial);
  }

  isFieldDirty(path: string): boolean {
    const now = getFormPathValue(this.current, path);
    const from = this.getStart(path);
    if (from === undefined) return now !== undefined;
    return !this.isSame(now, getFormPathValue(this.initial, from), path);
  }

  get dirtyFields(): string[] {
    return [...this.defaults.keys()].filter((path) => this.isFieldDirty(path));
  }
}

/** The type default of a field: `''`, `false`, `null` or `[]`. */
function createEmptyValue(value: unknown): unknown {
  if (Array.isArray(value)) return [];
  if (typeof value === 'boolean') return false;
  return typeof value === 'string' ? '' : null;
}

/** Every path a partial values object writes, as `[path, value]` pairs. */
export function getValueEntries(
  values: unknown,
  prefix = '',
): [string, unknown][] {
  if (!isPlainObject(values)) return [];
  return Object.entries(values).flatMap(([key, value]): [string, unknown][] => {
    const path = parseCanonicalPath(prefix ? `${prefix}.${key}` : key);
    if (!path) return [];
    // Objects merge key by key; lists and everything else replace.
    return isPlainObject(value) &&
      Object.getPrototypeOf(value) === Object.prototype
      ? getValueEntries(value, path)
      : [[path, value]];
  });
}
