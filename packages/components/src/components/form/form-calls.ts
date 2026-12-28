/** What the methods of war-form do once the form code is here: the element only holds their names. */
import { handleSubmitForResult } from './form-submit-result.js';
import {
  createErrorCalls,
  getErrorSnapshot,
  handleSourceClear,
  type ErrorSource,
} from './form-error-api.js';
import type { WarFormExternalOptions } from './form-option-types.js';
import { createCheckCalls } from './form-manual.js';
import { setFrozen } from './form-context.js';
import { createSharedData } from './form-state.js';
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
import { getRegisteredPaths, applyRename } from './form-rename.js';
import type { FormField } from './form-fields.js';
import { applyFieldClear } from './form-cleared.js';
import { createFormWatch, type WatchListener } from './form-watch.js';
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
  WarFormArrayOptions,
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
function applyRegistration(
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
  values.setDefault(path);
  form.syncState();
  if (isLater(later)) applyLaterDefault(form, path, later);
}

/** The calls that change the form. */
function createWriteCalls(form: FormController) {
  const { writes, checks, extras } = form;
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
    clearErrors: (options?: { source?: ErrorSource }) => {
      if (options?.source) return handleSourceClear(form, options.source);
      checks.clear();
      form.syncState();
    },
    submit: (intent?: string) => form.submission.submit(intent),
    submitForResult: (intent?: string) =>
      handleSubmitForResult(form.submission, intent),
    unregister: (path: string, options?: WarFormUnregisterOptions) =>
      extras.unregister(path, options),
    clearField: (path: string, options?: WarFormSetOptions) =>
      applyFieldClear(form, path, options),
    reloadInitialValues: () => extras.initial.load(),
    undo: () => extras.history.undo(),
    redo: () => extras.history.redo(),
    exportState: (options?: WarFormExportOptions) =>
      extras.exportState(options),
    importState: (json: string | WarFormExport) => extras.importState(json),
    clearDraft: () => extras.draft.clear(),
  };
}

/** The reads of the whole form. */
function createReadCalls(form: FormController) {
  const { writes, checks, extras, values } = form;
  return {
    isFieldDirty: (path: string) => values.isFieldDirty(path),
    isFieldTouched: (path: string) =>
      [...values.touched].some((other) => isSameBranch(other, path)),
    getDirtyValues: (options?: WarFormDirtyOptions) =>
      writes.getDirtyValues(options),
    snapshot: () => writes.snapshot(),
    restore: (token: WarFormSnapshot, options?: { valuesOnly?: boolean }) =>
      writes.restore(token, options),
    getErrors: () => getErrorSnapshot(checks.errors),
    getDisplayValue: (path: string) => extras.getDisplayValue(path),
    getArrayChanges: (path: string) => extras.getArrayChanges(path),
  };
}

/** The calls that bind, listen and move fields. */
function createBindCalls(form: FormController) {
  return {
    register: (path: string, options: WarFormFieldOptions) =>
      applyRegistration(form, path, options),
    syncPath: (name: string) => {
      const path = parseCanonicalPath(name);
      const group = form.groups.find((other) => other.path === path);
      if (group) form.syncValue(group);
    },
    setAccess: (name: string, access: WarFormFieldOptions) => {
      const path = parseCanonicalPath(name);
      if (!path) return;
      const { registered } = form.host;
      const next = { ...registered?.[path], ...access };
      form.host.registered = { ...registered, [path]: next };
      form.applyAccess();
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
    ) => createFormWatch(form, target, listener, options),
    getFieldElements: (name: string) => {
      const path = parseCanonicalPath(name);
      const group = form.groups.find((other) => other.path === path);
      return group ? [...group.elements] : [];
    },
    setFocus: (path: string, options?: WarFormFocusOptions) =>
      setFocus(form, path, options),
    renameField: (from: string, to: string, options?: WarFormRenameOptions) =>
      applyRename(form, from, to, options),
    getRegisteredPaths: () => getRegisteredPaths(form),
    getFieldRegistry: () => getFieldRegistry(form),
    bindElement: (element: FormField) => {
      if (form.host.contains(element)) return;
      form.outer.add(element);
      form.scan();
    },
  };
}

/** What `fieldArray()` forwards to. */
function createArrayCalls(form: FormController) {
  const { extras } = form;
  return {
    setIdKey: (path: string, { idKey }: WarFormArrayOptions) => {
      if (idKey === undefined) return;
      extras.idKeys.set(path, idKey);
      form.syncState();
    },
    editArray: (path: string, name: string, args: unknown[]) => {
      const create = form.arrays.edits[
        name as keyof FormController['arrays']['edits']
      ] as (...list: unknown[]) => never;
      form.arrays.update(path, create(...args));
    },
  };
}

/** The messages that come from outside. */
function createExternalCalls(form: FormController) {
  const { checks } = form;
  return {
    setExternalErrors: async (
      map: unknown,
      options: WarFormExternalOptions & { focus?: boolean } = {},
    ) => {
      await checks.setServerErrors(map, { ...options, isMapped: true });
      form.emit('form-server-errors-applied', { errors: checks.errors });
      form.syncState();
      if (!options.focus) return;
      const view = await checks.getView();
      await view?.handleInvalidSubmit(form, checks.errors);
    },
    clearExternalErrors: (paths?: string | readonly string[]) => {
      const { external } = checks.store;
      for (const name of [paths ?? Object.keys(external)].flat<
        unknown[]
      >() as string[])
        delete external[parseCanonicalPath(name) ?? name];
      checks.paint();
      form.syncState();
    },
  };
}

/** The reads of one field. */
function createFieldCalls(form: FormController) {
  const { values } = form;
  return {
    getFieldState: (path: string) =>
      // A frozen copy: what was read does not change under the reader.
      setFrozen(
        createSharedData(
          undefined,
          getFieldSubscription(form, parseCanonicalPath(path) ?? path),
        ),
      ),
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
  };
}

/** All that the methods of war-form forward to. */
export function createFormCalls(form: FormController) {
  return {
    ...createWriteCalls(form),
    ...createReadCalls(form),
    ...createBindCalls(form),
    ...createArrayCalls(form),
    ...createFieldCalls(form),
    ...createCheckCalls(form),
    ...createExternalCalls(form),
    ...createErrorCalls(form),
  };
}
