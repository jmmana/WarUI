/**
 * Valid, pending, touched, dirty and validated, of the form, its fields and its
 * groups: frozen snapshots, and one event per tick in which something moved.
 */
import { renderSubmitBlock } from './form-submit-block.js';
import { renderAnnouncer } from './form-submit-announce.js';
import { renderEnterHint } from './form-submit-hint.js';
import { renderEnhanced } from './form-submit-native.js';
import { renderSubmitShortcut } from './form-submit-shortcut.js';
import { renderSubmitLock } from './form-submit-lock.js';
import { setFrozen } from './form-context.js';
import type { FormController } from './form-controller.js';
import { GROUP, getMembers } from './form-field-groups.js';
import type {
  WarFormStateFlags,
  WarFormValidationState,
} from './form-option-types.js';
import { createSharedData } from './form-state.js';
import { isSameBranch } from './form-writes.js';

function getPathFlags(form: FormController, path: string): WarFormStateFlags {
  const { values, checks } = form;
  const invalid = Object.hasOwn(checks.errors, path);
  return {
    valid: !invalid,
    invalid,
    pending: checks.remote.isPending(path),
    touched: [...values.touched].some((other) => isSameBranch(other, path)),
    dirty: values.isFieldDirty(path),
    validated: checks.checked.has(path),
  };
}

/** A group is what its members and child groups are, and its own checks. */
export function getGroupFlags(
  form: FormController,
  name: string,
): WarFormStateFlags {
  const own = getPathFlags(form, GROUP + name);
  const children = form.host.groups?.[name]?.groups ?? [];
  const parts = [
    ...getMembers(form, name).map((path) => getPathFlags(form, path)),
    ...children.map((child) => getGroupFlags(form, child)),
  ];
  const invalid = own.invalid || parts.some((part) => part.invalid);
  return {
    valid: !invalid,
    invalid,
    pending: own.pending || parts.some((part) => part.pending),
    touched: parts.some((part) => part.touched),
    dirty: parts.some((part) => part.dirty),
    validated: parts.length > 0 && parts.every((part) => part.validated),
  };
}

const last = new WeakMap<FormController, WarFormValidationState>();

/** The state now; the same object while nothing in it changed. */
export function getValidationState(
  form: FormController,
): WarFormValidationState {
  const { values, checks, groups, host } = form;
  const paths = groups.map((group) => group.path);
  const invalid = Object.keys(checks.errors).length > 0;
  const next = createSharedData<WarFormValidationState>(last.get(form), {
    valid: !invalid,
    invalid,
    pending: checks.pending > 0 || checks.remote.size > 0,
    touched: values.touched.size > 0,
    dirty: values.isDirty,
    validated:
      paths.length > 0 && paths.every((path) => checks.checked.has(path)),
    fields: Object.fromEntries(
      paths.map((path) => [path, getPathFlags(form, path)]),
    ),
    groups: Object.fromEntries(
      Object.keys(host.groups ?? {}).map((name) => [
        name,
        getGroupFlags(form, name),
      ]),
    ),
  });
  last.set(form, setFrozen(next));
  return next;
}

const told = new WeakMap<FormController, WarFormValidationState>();
const waiting = new WeakSet<FormController>();

/** `war-form-validation-state-change`, once for all that moved in a tick. */
export function handleStateTick(form: FormController): void {
  renderSubmitBlock(form);
  renderSubmitLock(form);
  renderSubmitShortcut(form);
  renderEnhanced(form);
  renderEnterHint(form);
  renderAnnouncer(form);
  if (waiting.has(form)) return;
  waiting.add(form);
  queueMicrotask(() => {
    waiting.delete(form);
    const previous = told.get(form);
    const next = getValidationState(form);
    told.set(form, next);
    if (previous && previous !== next)
      form.emit('form-validation-state-change', { previous, next });
  });
}
