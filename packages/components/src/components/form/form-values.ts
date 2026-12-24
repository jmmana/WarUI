/** The value store of a form: what was declared, what is typed, what changed. */
import { parseRowPath } from './form-array-rules.js';
import { devWarn } from '../../base/dev-warn.js';
import { parseFieldValue } from './form-coerce.js';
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
  applyPathRemoval,
  setFormPathValue,
} from './form-path.js';
import type { WarFormFieldOptions } from './form-option-types.js';
import {
  isRoundTripWarned,
  createParsedValue,
  type FormRead,
} from './form-parse.js';
import type { WarFormValues } from './form-types.js';
import type { WarForm } from './war-form.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';

type Rules = Readonly<Record<string, WarFormFieldOptions>> | undefined;

export class FormValues {
  current: WarFormValues = {};
  initial: WarFormValues = {};
  /** What each field held when it appeared, for fields without an initial value. */
  readonly defaults = new Map<string, unknown>();
  readonly touched = new Set<string>();
  /** Paths kept without their field: no rules apply to them. */
  readonly detached = new Set<string>();

  /** The keys of the lists the page edits with `fieldArray()`. */
  readonly lists: FormLists = new Map();
  /** The starting values as the page declared them. */
  #declared: WarFormValues = {};

  constructor(readonly host?: WarForm) {}

  /** The rules of a field; `items[].name` covers every item. */
  getRule(path: string): WarFormFieldOptions | undefined {
    const find = (rules: Rules) =>
      rules?.[path] ?? rules?.[path.replace(/\[\d+\]/g, '[]')];
    const fields = find(this.host?.fields);
    const own = find(this.host?.registered);
    const rule = own ? { ...fields, ...own } : fields;
    // A field of a row also has the rules its list says for that name.
    const row = parseRowPath(path);
    const shared = row && this.host?.fields?.[row.list]?.itemRules?.[row.name];
    return shared ? { ...rule, rules: { ...shared, ...rule?.rules } } : rule;
  }

  /** Deep equality with the comparisons of the fields. */
  isSame(now: unknown, start: unknown, path = ''): boolean {
    const host = this.host;
    if (!host?.isEqual && !host?.fields && !host?.registered)
      return isSameFormData(now, start);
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
  read(group: FormFieldGroup): FormRead {
    const { path } = group;
    const rule = this.getRule(path);
    const raw = getFieldValue(group, rule);
    const from = this.getStart(path);
    const coerced = parseFieldValue(
      raw,
      group.elements[0]!,
      rule,
      typeof (from && getFormPathValue(this.initial, from)) === 'number' ||
        typeof getFormPathValue(this.current, path) === 'number',
    );
    if (rule?.valueAsNumber && rule.valueAsDate)
      devWarn('war-form', `"${path}" has both valueAsNumber and valueAsDate.`);
    if (!rule?.parse)
      return { value: coerced.value, isInvalid: coerced.isInvalid };
    return createParsedValue(rule, coerced.value, {
      path,
      previous: createFormCopy(getFormPathValue(this.current, path)),
    });
  }

  /** Shows a held value in a field. */
  write(group: FormFieldGroup, value: unknown): void {
    const rule = this.getRule(group.path);
    const format = rule?.format;
    const shown = format && value !== undefined ? format(value) : value;
    if (format && rule.parse && value !== undefined && value !== '')
      isRoundTripWarned(group.path, rule, value, shown);
    setFieldValue(group, shown, rule);
  }

  /** Shows the value of a path in the other inputs that share it. */
  mirror(group: FormFieldGroup, source: Element): void {
    const elements = group.elements.filter((element) => element !== source);
    this.write(
      { path: group.path, elements },
      getFormPathValue(this.current, group.path),
    );
  }

  /** The default of the field's own options, when it wins over the form's. */
  getFieldDefault(path: string, declared: unknown): unknown {
    const own = this.getRule(path)?.defaultValue;
    const isOwn =
      declared === undefined || this.host?.defaultPrecedence === 'field-first';
    return isOwn ? own : undefined;
  }

  /** Registers a field: a known value is shown in it, otherwise its own is taken. */
  register(group: FormFieldGroup): void {
    const { path } = group;
    const from = this.getStart(path);
    const declared = from && getFormPathValue(this.#declared, from);
    // A field with a starting value was shown it early: its default is empty.
    if (!this.defaults.has(path)) this.#setFirstDefault(group, from, declared);
    if (
      from !== undefined &&
      getFormPathValue(this.initial, from) === undefined
    )
      this.#setPath(
        this.initial,
        from,
        createFormCopy(declared ?? this.defaults.get(path)),
      );
    if (getFormPathValue(this.current, path) === undefined)
      this.#setPath(this.current, path, createFormCopy(this.getInitial(path)));
    this.write(group, getFormPathValue(this.current, path));
  }

  /** Remembers what the field starts with when the form gives it nothing. */
  #setFirstDefault(
    group: FormFieldGroup,
    from: string | undefined,
    declared: unknown,
  ): void {
    const { path } = group;
    const own =
      from === undefined ? undefined : this.getFieldDefault(path, declared);
    if (own === undefined) {
      this.defaults.set(
        path,
        declared === undefined
          ? createFormCopy(this.read(group).value)
          : createEmptyValue(declared),
      );
      return;
    }
    this.defaults.set(path, createFormCopy(own));
    this.#setPath(this.initial, from!, createFormCopy(own));
    const now = getFormPathValue(this.current, path);
    if (now === undefined || isSameFormData(now, declared))
      this.#setPath(this.current, path, createFormCopy(own));
  }

  /** A registered default also counts for a path with no element. */
  setDefault(path: string): void {
    const declared = getFormPathValue(this.#declared, path);
    const own = this.getFieldDefault(path, declared);
    if (own === undefined || this.defaults.has(path)) return;
    this.defaults.set(path, createFormCopy(own));
    this.#setPath(this.initial, path, createFormCopy(own));
    if (
      getFormPathValue(this.current, path) === undefined ||
      declared === getFormPathValue(this.current, path)
    )
      this.#setPath(this.current, path, createFormCopy(own));
  }

  /** Makes `value` what the path starts with from now on. */
  setStart(path: string, value: unknown): void {
    const from = this.getStart(path) ?? path;
    applyPathRemoval(this.initial, from);
    this.#setPath(this.initial, from, createFormCopy(value));
    this.defaults.set(path, createFormCopy(value));
    const rule = this.host?.registered?.[path];
    if (rule && 'defaultValue' in rule) rule.defaultValue = value;
  }

  #setPath(target: WarFormValues, path: string, value: unknown): boolean {
    const isList = this.host?.numericSegmentsCreateArrays !== false;
    return setFormPathValue(target, path, value, isList);
  }

  /** Forgets what a field started with, so that it registers again. */
  forget(path: string): void {
    this.defaults.delete(path);
    if (this.touched.has(path) || this.isFieldDirty(path)) return;
    applyPathRemoval(this.current, path);
    applyPathRemoval(this.initial, path);
    const declared = getFormPathValue(this.#declared, path);
    // A path without an element has no scan to bring its value back.
    if (declared === undefined) return;
    this.#setPath(this.initial, path, createFormCopy(declared));
    this.#setPath(this.current, path, createFormCopy(declared));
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
    // Spread: an instance would be kept as it is, and written into.
    this.initial = createFormCopy({ ...(isPlainObject(declared) && declared) });
    this.#declared = createFormCopy(this.initial);
    updateListKeys(this.lists, this.initial);
    for (const [path, value] of this.defaults) {
      if (isRemovedItem(this.lists, path)) continue;
      const start = getFormPathValue(this.initial, path);
      const own = this.getFieldDefault(path, start);
      if (own !== undefined || start === undefined)
        this.#setPath(this.initial, path, createFormCopy(own ?? value));
    }
    this.current = createFormCopy(this.initial);
    this.touched.clear();
  }

  /** Stores a value; true when it differs from the one held. */
  set(path: string, value: unknown): boolean {
    const now = getFormPathValue(this.current, path);
    // With `emptyAs`, which empty value is held matters.
    const isStrict = 'emptyAs' in (this.getRule(path) ?? {});
    if (isStrict ? Object.is(now, value) : isSameFormData(now, value))
      return false;
    return this.#setPath(this.current, path, createFormCopy(value));
  }

  get isDirty(): boolean {
    return !this.isSame(this.current, this.initial);
  }

  isFieldDirty(path: string): boolean {
    const now = getFormPathValue(this.current, path);
    if (now === undefined && this.keptDirty.has(path)) return true;
    const from = this.getStart(path);
    if (from === undefined) return now !== undefined;
    return !this.isSame(now, getFormPathValue(this.initial, from), path);
  }

  /** Paths taken out with `keepDirty` while they had changed. */
  readonly keptDirty = new Set<string>();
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
