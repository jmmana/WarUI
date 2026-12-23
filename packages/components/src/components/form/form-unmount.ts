/** What happens to the state of fields that leave the form. */
import type { FormController } from './form-controller.js';
import type { FormFieldGroup } from './form-fields.js';
import { isRemovedItem } from './form-list-keys.js';
import { parseCanonicalPath, applyPathRemoval } from './form-path.js';

export { applyPathRemoval };
import type {
  WarFormUnmountPolicy,
  WarFormUnregisterOptions,
} from './form-option-types.js';
import { isSameBranch } from './form-writes.js';

/** Which parts of a removed field's state stay. */
function applyFieldRemoval(
  form: FormController,
  path: string,
  { keepValue, keepError, keepDirty }: WarFormUnregisterOptions = {},
): void {
  const { values, checks } = form;
  const from = values.getStart(path);
  const isTarget = (other: string) => isSameBranch(other, path);
  if (keepDirty && !keepValue && values.isFieldDirty(path))
    values.keptDirty.add(path);
  if (!keepValue) applyPathRemoval(values.current, path);
  // With `keepDirty` the start stays, so the path still counts as changed.
  if (!keepValue && !keepDirty && from !== undefined)
    applyPathRemoval(values.initial, from);
  if (!keepValue && !keepDirty)
    for (const map of [values.defaults, values.touched])
      for (const other of [...map.keys()])
        if (isTarget(other)) map.delete(other);
  if (!keepError) checks.drop(isTarget);
}

/** What happens to the state of a field that leaves the page. */
export function getUnmountPolicy(
  form: FormController,
  path: string,
): WarFormUnmountPolicy {
  const rule = form.values.getRule(path);
  if (rule?.unmountPolicy) return rule.unmountPolicy;
  const isKept = rule?.keepValueOnUnmount;
  if (isKept !== undefined) return isKept ? 'keep-all' : 'remove';
  const { unmountPolicy, keepValuesOnUnmount } = form.host;
  return (
    unmountPolicy ?? (keepValuesOnUnmount === false ? 'remove' : 'keep-all')
  );
}

/**
 * Applies the unmount policy to the fields that left the page. Returns the
 * groups removed, so their elements are read again if they return.
 */
export function updateGoneFields(
  form: FormController,
  previous: readonly FormFieldGroup[],
  found: readonly FormFieldGroup[],
): FormFieldGroup[] {
  const { values, checks } = form;
  const present = new Set(found.map((group) => group.path));
  for (const path of present) values.detached.delete(path);
  return previous.filter(({ path }) => {
    if (present.has(path) || isRemovedItem(values.lists, path)) return false;
    const policy = getUnmountPolicy(form, path);
    if (policy === 'keep-all') return false;
    if (policy === 'remove') {
      applyFieldRemoval(form, path);
      // An element that comes back must not bring the removed text with it.
      const group = previous.find((other) => other.path === path)!;
      if (group.elements.every((element) => !element.isConnected))
        values.write(group, undefined);
    } else {
      // Only the value stays: no messages and no rules while it is away.
      values.detached.add(path);
      checks.drop((other) => isSameBranch(other, path));
    }
    return true;
  });
}

/** Removes a value from the form; fields still on the page stay as they are. */
export function applyUnregister(
  form: FormController,
  name: string,
  options?: WarFormUnregisterOptions,
): void {
  const path = parseCanonicalPath(name);
  if (!path) return;
  applyFieldRemoval(form, path, options);
  form.syncState();
  form.emitChange(path);
}
