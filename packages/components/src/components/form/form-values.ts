/** The value store of a form: what was declared, what is typed, what changed. */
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
import type { WarFormValues } from './form-types.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';

export class FormValues {
  current: WarFormValues = {};
  initial: WarFormValues = {};
  /** What each field held when it appeared, for fields without an initial value. */
  readonly defaults = new Map<string, unknown>();
  readonly touched = new Set<string>();

  /** The keys of the lists the page edits with `fieldArray()`. */
  readonly lists: FormLists = new Map();

  /** Registers a field: a known value is shown in it, otherwise its own is taken. */
  register(group: FormFieldGroup): void {
    const { path } = group;
    if (!this.defaults.has(path))
      this.defaults.set(path, createFormCopy(getFieldValue(group)));
    const from = getStartPath(this.lists, path);
    if (
      from !== undefined &&
      getFormPathValue(this.initial, from) === undefined
    )
      setFormPathValue(
        this.initial,
        from,
        createFormCopy(this.defaults.get(path)),
      );
    if (getFormPathValue(this.current, path) === undefined)
      setFormPathValue(
        this.current,
        path,
        createFormCopy(this.getInitial(path)),
      );
    setFieldValue(group, getFormPathValue(this.current, path));
  }

  /** What a field started with; a field of an added item starts empty. */
  getInitial(path: string): unknown {
    const from = getStartPath(this.lists, path);
    return from === undefined
      ? this.defaults.get(path)
      : getFormPathValue(this.initial, from);
  }

  /** Makes `declared` the new starting point: values, dirty and touched start over. */
  rebase(declared: unknown): void {
    this.initial = isPlainObject(declared) ? createFormCopy(declared) : {};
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
    return !isSameFormData(this.current, this.initial);
  }

  isFieldDirty(path: string): boolean {
    const now = getFormPathValue(this.current, path);
    const from = getStartPath(this.lists, path);
    if (from === undefined) return now !== undefined;
    return !isSameFormData(now, getFormPathValue(this.initial, from));
  }

  get dirtyFields(): string[] {
    return [...this.defaults.keys()].filter((path) => this.isFieldDirty(path));
  }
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
