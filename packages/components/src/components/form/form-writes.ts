/** Writing from code: values, batches, resets, new starting points and snapshots. */
import { setRowValue } from './form-arrays.js';
import { applyMode } from './form-modes.js';
import { renderRuleHint } from './form-rule-marks.js';
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { createFormCopy, isSameFormData } from './form-data.js';
import { isBranchFound } from './form-cleared.js';
import { getFormDiff } from './form-diff.js';
import type { FormFieldGroup } from './form-fields.js';
import { createKeptValues } from './form-kept-values.js';
import type { FormListKeys } from './form-list-keys.js';
import {
  getFormPathValue,
  parseCanonicalPath,
  setFormPathValue,
} from './form-path.js';
import type { WarFormPath } from './form-option-types.js';
import type {
  WarFormDirtyOptions,
  WarFormResetFieldOptions,
  WarFormResetOptions,
  WarFormSetOptions,
  WarFormSnapshot,
  WarFormValues,
} from './form-types.js';
import { getValueEntries } from './form-values.js';

/** True when one path is the other, or holds it. */
export const isSameBranch = (path: string, branch: string): boolean =>
  path === branch ||
  path.startsWith(`${branch}.`) ||
  path.startsWith(`${branch}[`);

export interface Saved {
  values: WarFormValues;
  initial: WarFormValues;
  touched: string[];
  lists: [string, FormListKeys][];
}

const snapshots = new WeakMap<
  WarFormSnapshot,
  { form: FormController; saved: Saved }
>();

export class FormWrites {
  /** Paths written inside the open batch. */
  #batched = new Set<string>();

  constructor(readonly form: FormController) {}

  /** Tells the page about written paths, once; a batch waits for its end. */
  commit(paths: readonly string[], isSilent = false, isChecked = true): void {
    const { form } = this;
    if (form.subscriptions.depth) {
      for (const path of paths) this.#batched.add(path);
      return;
    }
    for (const path of paths) {
      form.watchers.typing.delete(path);
      this.#applyValue(path);
    }
    if (isSilent) form.subscriptions.skip();
    form.syncState();
    if (!isSilent) form.emitChange(paths.length === 1 ? paths[0]! : '');
    if (isChecked)
      for (const path of paths) void form.checks.handleChange(path);
  }

  /** Writes one value from code, as if the user had typed it. */
  setValue(
    name: WarFormPath,
    value: unknown,
    options: boolean | WarFormSetOptions = {},
  ): void {
    const all =
      typeof options === 'boolean'
        ? ({ markTouched: options } as WarFormSetOptions)
        : options;
    const { silent, shouldValidate, markDirty = all.shouldDirty } = all;
    const markTouched = all.markTouched ?? all.shouldTouch;
    const path = parseCanonicalPath(name);
    if (!path || !this.#isReachable(path)) return;
    const { values } = this.form;
    if (markTouched) values.touched.add(path);
    if (markDirty === false)
      setFormPathValue(values.initial, path, createFormCopy(value));
    if (setRowValue(this.form, path, value))
      this.commit([path], silent, all.validate !== false);
    else {
      // A write from code formats the text even when the value is the same.
      if (values.getRule(path)?.format) this.#applyValue(path);
      this.form.syncState();
    }
    if (shouldValidate) isBranchFound(this.form, path);
  }

  /** With `missingPaths="warn"`, a value is not written below an object that is not there. */
  #isReachable(path: string): boolean {
    const { host } = this.form;
    const isStrict =
      host.missingPaths === 'warn' || host.createMissingContainers === false;
    if (!isStrict) return true;
    const end = Math.max(path.lastIndexOf('.'), path.lastIndexOf('['));
    const parent =
      end > 0
        ? getFormPathValue(this.form.values.current, path.slice(0, end))
        : {};
    if (typeof parent === 'object' && parent !== null) return true;
    devWarn(
      'war-form',
      `"${path}" was not written because its parent is missing.`,
    );
    return false;
  }

  /** Writes many values; objects merge key by key, lists are replaced. */
  setValues(values: unknown): void {
    const paths = getValueEntries(values)
      .filter(([path, value]) => this.form.values.set(path, value))
      .map(([path]) => path);
    if (paths.length) this.commit(paths);
  }

  /** Runs `change`; its writes are told once, and undone if it throws. */
  batch(change: () => unknown): void {
    const { subscriptions } = this.form;
    const saved = this.getSaved();
    const written = new Set(this.#batched);
    subscriptions.depth++;
    try {
      if (change() instanceof Promise)
        devWarn('war-form', 'batch() does not wait for async functions.');
    } catch (error) {
      this.load(saved);
      this.#batched = written;
      throw error;
    } finally {
      subscriptions.depth--;
      if (!subscriptions.depth) {
        const paths = [...this.#batched];
        this.#batched.clear();
        if (paths.length) this.commit(paths);
        else this.form.syncState();
      }
    }
  }

  /** Puts the starting values back and forgets errors; `values` sets a new start. */
  reset(values?: unknown, options: WarFormResetOptions = {}): void {
    const { form } = this;
    const restoreKept = options.keepDirtyValues
      ? createKeptValues(form)
      : undefined;
    const current = options.keepValues
      ? createFormCopy(form.values.current)
      : undefined;
    const before = this.getSaved();
    const hadState = this.#hasState();
    form.values.rebase(values === undefined ? form.values.initial : values);
    form.extras.history.clear();
    if (current) form.values.current = current;
    restoreKept?.();
    form.checks.clear();
    form.submission.submitCount = 0;
    applyMode(form);
    this.renderAll();
    const isSame =
      isSameFormData(before.values, form.values.current) &&
      isSameFormData(before.initial, form.values.initial);
    form.syncState();
    if (isSame && !hadState) return;
    const detail = { values: form.getValues() };
    form.emit('form-reset', detail);
    form.host.onReset?.(detail.values);
  }

  #hasState(): boolean {
    const { values, checks, submission } = this.form;
    return (
      values.touched.size > 0 ||
      submission.submitCount > 0 ||
      Object.keys(checks.errors).length > 0
    );
  }

  /** Sets a field or a subtree back to where it started. */
  resetField(name: string, options: WarFormResetFieldOptions = {}): void {
    const path = parseCanonicalPath(name);
    if (!path) return;
    const { values, checks } = this.form;
    const isTarget = (other: string) => isSameBranch(other, path);
    if (!options.keepTouched)
      for (const touched of values.touched)
        if (isTarget(touched)) values.touched.delete(touched);
    if (!options.keepError) checks.drop(isTarget);
    if ('defaultValue' in options) values.setStart(path, options.defaultValue);
    const next = createFormCopy(values.getInitial(path));
    if (options.keepDirty || !values.set(path, next))
      return this.form.syncState();
    this.#applyValue(path);
    this.form.syncState();
    this.form.emitChange(path);
  }

  /** Makes `values` the start that dirty state compares with, keeping what is typed. */
  setInitialValues(initial: unknown): void {
    const { form } = this;
    const current = createFormCopy(form.values.current);
    const touched = [...form.values.touched];
    form.values.rebase(initial);
    form.values.current = current;
    for (const path of touched) form.values.touched.add(path);
    form.syncState();
  }

  /** The changed values only, in the shape of the values. */
  getDirtyValues(options: WarFormDirtyOptions = {}): WarFormValues {
    const { values } = this.form;
    const found = getFormDiff(values.current, values.initial, '', {
      lists: values.matchedLists,
      isSame: values.isSame.bind(values),
      leaf: createFormCopy,
      isWholeList: options.arrayPolicy !== 'items',
      isEveryList: options.arrayPolicy === 'items',
    });
    return (found ?? {}) as WarFormValues;
  }

  getSaved(): Saved {
    const { current, initial, touched, lists } = this.form.values;
    return {
      values: createFormCopy(current),
      initial: createFormCopy(initial),
      touched: [...touched],
      lists: [...lists].map(([path, keys]) => [
        path,
        { now: [...keys.now], start: [...keys.start] },
      ]),
    };
  }

  load(saved: Saved): void {
    const { values } = this.form;
    values.current = createFormCopy(saved.values);
    values.initial = createFormCopy(saved.initial);
    values.touched.clear();
    for (const path of saved.touched) values.touched.add(path);
    values.lists.clear();
    for (const [path, keys] of saved.lists)
      values.lists.set(path, { now: [...keys.now], start: [...keys.start] });
    this.renderAll();
  }

  /** The whole state as an opaque token for `restore()`. */
  snapshot(): WarFormSnapshot {
    const token: WarFormSnapshot = Object.freeze({ createdAt: Date.now() });
    snapshots.set(token, { form: this.form, saved: this.getSaved() });
    return token;
  }

  /** Brings a snapshot of this form back; false for one of another form. */
  restore(
    token: WarFormSnapshot,
    options: { valuesOnly?: boolean } = {},
  ): boolean {
    const found = snapshots.get(token);
    if (found?.form !== this.form) return false;
    const { form } = this;
    const before = this.getSaved();
    const { saved } = found;
    this.load(options.valuesOnly ? { ...before, values: saved.values } : saved);
    if (isSameFormData(before, this.getSaved())) return true;
    form.syncState();
    form.emitChange('');
    form.host.onRestore?.(form.getValues());
    return true;
  }

  renderAll(): void {
    this.form.watchers.typing.clear();
    this.form.forgetFields();
    for (const group of this.form.groups) this.#renderValue(group);
  }

  #renderValue(group: FormFieldGroup): void {
    const { values } = this.form;
    values.write(group, getFormPathValue(values.current, group.path));
  }

  /** Shows the stored values in the fields at, above or below a path. */
  #applyValue(path: string): void {
    for (const group of this.form.groups)
      if (isSameBranch(group.path, path) || isSameBranch(path, group.path)) {
        this.#renderValue(group);
        renderRuleHint(this.form, group);
      }
  }
}
