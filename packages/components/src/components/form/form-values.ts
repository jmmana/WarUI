/** The value store of a form: what was declared, what is typed, what changed. */
import { createFormCopy, isSameFormData } from './form-data.js';
import { getFieldValue, setFieldValue, type FormFieldGroup } from './form-fields.js';
import { getFormPathValue, parseCanonicalPath, setFormPathValue } from './form-path.js';
import type { WarFormValues } from './form-types.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';

export class FormValues {
  current: WarFormValues = {};
  initial: WarFormValues = {};
  /** What each field held when it appeared, for fields without an initial value. */
  readonly defaults = new Map<string, unknown>();
  readonly touched = new Set<string>();

  /** Registers a field: a known value is shown in it, otherwise its own is taken. */
  register(group: FormFieldGroup): void {
    const { path } = group;
    if (!this.defaults.has(path)) this.defaults.set(path, createFormCopy(getFieldValue(group)));
    const initial = getFormPathValue(this.initial, path);
    if (initial === undefined)
      setFormPathValue(this.initial, path, createFormCopy(this.defaults.get(path)));
    const stored = getFormPathValue(this.current, path);
    if (stored === undefined)
      setFormPathValue(this.current, path, createFormCopy(getFormPathValue(this.initial, path)));
    setFieldValue(group, getFormPathValue(this.current, path));
  }

  /** Makes `declared` the new starting point: values, dirty and touched start over. */
  rebase(declared: unknown): void {
    this.initial = isPlainObject(declared) ? createFormCopy(declared) : {};
    for (const [path, value] of this.defaults)
      if (getFormPathValue(this.initial, path) === undefined)
        setFormPathValue(this.initial, path, createFormCopy(value));
    this.current = createFormCopy(this.initial);
    this.touched.clear();
  }

  /** Stores a value; true when it differs from the one held. */
  set(path: string, value: unknown): boolean {
    if (isSameFormData(getFormPathValue(this.current, path), value)) return false;
    return setFormPathValue(this.current, path, createFormCopy(value));
  }

  get isDirty(): boolean {
    return !isSameFormData(this.current, this.initial);
  }

  isFieldDirty(path: string): boolean {
    return !isSameFormData(
      getFormPathValue(this.current, path),
      getFormPathValue(this.initial, path),
    );
  }

  get dirtyFields(): string[] {
    return [...this.defaults.keys()].filter((path) => this.isFieldDirty(path));
  }
}

/** Every path a partial values object writes, as `[path, value]` pairs. */
export function getValueEntries(values: unknown, prefix = ''): [string, unknown][] {
  if (!isPlainObject(values)) return [];
  return Object.entries(values).flatMap(([key, value]): [string, unknown][] => {
    const path = parseCanonicalPath(prefix ? `${prefix}.${key}` : key);
    if (!path) return [];
    // Objects merge key by key; lists and everything else replace.
    return isPlainObject(value) && Object.getPrototypeOf(value) === Object.prototype
      ? getValueEntries(value, path)
      : [[path, value]];
  });
}
