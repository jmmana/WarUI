/** What the methods of war-form do once the form code is here: the element only holds their names. */
import type { FormController } from './form-controller.js';
import { isSameBranch } from './form-writes.js';
import { devWarn } from '../../base/dev-warn.js';
import { createFormCopy, isSameFormData } from './form-data.js';
import {
  getFieldSubscription,
  type FieldListener,
} from './form-field-watch.js';
import { getFieldValue } from './form-fields.js';
import { applyLaterDefault, isLater } from './form-async-default.js';
import { setFocus } from './form-focus.js';
import { getFieldRegistry } from './form-registry.js';
import { getRegisteredPaths, renameField } from './form-rename.js';
import type { FormField } from './form-fields.js';
import { clearField } from './form-cleared.js';
import { watchFormPaths, type WatchListener } from './form-watch.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import type {
  WarFormDirtyOptions,
  WarFormErrorInput,
  WarFormResetFieldOptions,
  WarFormResetOptions,
  WarFormSetOptions,
  WarFormSnapshot,
  WarFormValues,
} from './form-types.js';
import type {
  WarFormExport,
  WarFormExportOptions,
  WarFormFieldOptions,
  WarFormFocusOptions,
  WarFormPath,
  WarFormRenameOptions,
  WarFormSubscribeFieldOptions,
  WarFormUnregisterOptions,
  WarFormWatchOptions,
} from './form-option-types.js';

export type FormCalls = ReturnType<typeof createFormCalls>;

/** Keeps the options a field was registered with, and applies them. */
function register(
  form: FormController,
  name: string,
  options: WarFormFieldOptions,
): void {
  const path = parseCanonicalPath(name);
  if (!path) return;
  const { host, values } = form;
  const old = host.registered?.[path];
  if (old && 'defaultValue' in old && 'defaultValue' in options)
    if (!isSameFormData(old.defaultValue, options.defaultValue))
      devWarn('war-form', `"${path}" has two different default values.`);
  const next = { ...old, ...options };
  const later = options.defaultValue;
  if (isLater(later)) delete next.defaultValue;
  host.registered = { ...host.registered, [path]: next };
  values.forget(path);
  form.forgetFields();
  form.scan();
  values.addDefault(path);
  form.syncState();
  if (isLater(later)) applyLaterDefault(form, path, later);
}

export function createFormCalls(form: FormController) {
  const { writes, checks, extras, values } = form;
  return {
    setTouched: (path: string, isTouched = true) =>
      form.setTouched(path, isTouched),
    setValue: (
      path: WarFormPath,
      value: unknown,
      options?: boolean | WarFormSetOptions,
    ) => writes.setValue(path, value, options),
    setValues: (next: WarFormValues) => writes.setValues(next),
    batch: (change: () => void) => writes.batch(change),
    getState: () => (form.readAll(), form.getState()),
    reset: (next?: WarFormValues, options?: WarFormResetOptions) =>
      writes.reset(next, options),
    resetField: (path: string, options?: WarFormResetFieldOptions) =>
      writes.resetField(path, options),
    setInitialValues: (next: WarFormValues) => writes.setInitialValues(next),
    checkValidity: () => (form.readAll(), checks.run()),
    setErrors: async (errors: WarFormErrorInput) => {
      await checks.setServerErrors(errors);
      form.syncState();
    },
    clearErrors: () => {
      checks.clear();
      form.syncState();
    },
    submit: () => form.submission.submit(),
    unregister: (path: string, options?: WarFormUnregisterOptions) =>
      extras.unregister(path, options),
    clearField: (path: string, options?: WarFormSetOptions) =>
      clearField(form, path, options),
    reloadInitialValues: () => extras.initial.load(),
    undo: () => extras.history.undo(),
    redo: () => extras.history.redo(),
    exportState: (options?: WarFormExportOptions) =>
      extras.exportState(options),
    importState: (json: string | WarFormExport) => extras.importState(json),
    clearDraft: () => extras.draft.clear(),

    isFieldDirty: (path: string) => values.isFieldDirty(path),
    isFieldTouched: (path: string) =>
      [...values.touched].some((other) => isSameBranch(other, path)),
    getDirtyValues: (options?: WarFormDirtyOptions) =>
      writes.getDirtyValues(options),
    snapshot: () => writes.snapshot(),
    restore: (token: WarFormSnapshot, options?: { valuesOnly?: boolean }) =>
      writes.restore(token, options),
    getErrors: () => checks.errors,
    getDisplayValue: (path: string) => extras.getDisplayValue(path),
    getArrayChanges: (path: string) => extras.getArrayChanges(path),

    register: (path: string, options: WarFormFieldOptions) =>
      register(form, path, options),
    syncPath: (name: string) => {
      const path = parseCanonicalPath(name);
      const group = form.groups.find((other) => other.path === path);
      if (group) form.syncValue(group);
    },
    setFieldElement: (path: string, element?: Element) => {
      if (element) form.refs.set(path, element);
      else form.refs.delete(path);
    },
    subscribe: (...args: unknown[]) => form.subscriptions.subscribe(...args),
    subscribeField: (
      path: string,
      listener: FieldListener,
      options?: WarFormSubscribeFieldOptions,
    ) => form.watchers.subscribeField(path, listener, options),
    watch: (
      target: string | readonly string[],
      listener: WatchListener,
      options?: WarFormWatchOptions,
    ) => watchFormPaths(form, target, listener, options),
    getFieldElements: (name: string) => {
      const path = parseCanonicalPath(name);
      const group = form.groups.find((other) => other.path === path);
      return group ? [...group.elements] : [];
    },
    setFocus: (path: string, options?: WarFormFocusOptions) =>
      setFocus(form, path, options),
    renameField: (
      from: string,
      to: string,
      options?: WarFormRenameOptions,
    ) => renameField(form, from, to, options),
    getRegisteredPaths: () => getRegisteredPaths(form),
    getFieldRegistry: () => getFieldRegistry(form),
    setAdapted: (path: string, isAdapted: boolean) => {
      form.adapted[isAdapted ? 'add' : 'delete'](path);
    },
    bindElement: (element: FormField) => {
      form.outer.add(element);
      form.scan();
    },
    addReader: (read: () => void) => {
      form.readers.add(read);
      return () => void form.readers.delete(read);
    },
    getFieldState: (path: string) =>
      getFieldSubscription(form, parseCanonicalPath(path) ?? path),
    getValue: (path: WarFormPath) => {
      const at = parseCanonicalPath(path);
      return at && createFormCopy(getFormPathValue(values.current, at));
    },
    getRawValue: (name: string) => {
      const path = parseCanonicalPath(name);
      const group = form.groups.find((other) => other.path === path);
      return group && getFieldValue(group, values.getRule(group.path));
    },
    getDefaultValue: (path: string) =>
      createFormCopy(values.getInitial(parseCanonicalPath(path) ?? path)),

    editArray: (path: string, name: string, args: unknown[]) => {
      const create = form.arrays.edits[
        name as keyof FormController['arrays']['edits']
      ] as (...list: unknown[]) => never;
      form.arrays.update(path, create(...args));
    },
  };
}
