/** The fields while a send runs, by `lockWhilePending` (FORM-A12-F20). */
import { setMark } from './form-access.js';
import type { FormController } from './form-controller.js';
import { getFormPathValue } from './form-path.js';

const guards = new WeakMap<FormController, (event: Event) => void>();
const locked = new WeakSet<FormController>();

/** Controls that keys, the pointer or a drop change in spite of `readonly`. */
const OPEN = 'select, [type="range"], [type="color"], [type="file"]';

/** True for an event that would change a control that knows no `readonly`. */
function isChange(event: Event): boolean {
  const [target] = event.composedPath() as Element[];
  if (target?.matches(OPEN)) return (event as KeyboardEvent).key !== 'Tab';
  return (
    event.type === 'click' &&
    !!target?.matches('[type="checkbox"], [type="radio"]')
  );
}

/** Stops those events, or lets them through again. */
function setGuard(form: FormController, isOn: boolean): void {
  let guard = guards.get(form);
  if (!guard) {
    guard = (event) => {
      if (isChange(event)) event.preventDefault();
    };
    guards.set(form, guard);
  }
  const change = isOn ? 'addEventListener' : 'removeEventListener';
  for (const type of ['click', 'mousedown', 'touchstart', 'keydown', 'drop'])
    form.host[change](type, guard, true);
}

/** Makes the fields read-only while a send runs, and back. */
export function renderSubmitLock(form: FormController): void {
  const isWanted =
    form.host.lockWhilePending === 'readonly' && form.submission.isSubmitting;
  if (!isWanted && !locked.has(form)) return;
  for (const group of form.groups) {
    const isOwn = form.values.getRule(group.path)?.readOnly === true;
    for (const element of group.elements) {
      setMark(element, 'aria-readonly', isWanted);
      if (!isOwn) setMark(element, 'readonly', isWanted);
    }
  }
  if (isWanted === locked.has(form)) return;
  setGuard(form, isWanted);
  if (!isWanted) return void locked.delete(form);
  locked.add(form);
  form.polite.announce(form.text('formLocked'));
}

/**
 * `changedSinceSubmit`: with `trackChanges`, the fields edited since the send
 * that runs or succeeded was made.
 */
export function getChangedSinceSubmit(form: FormController): string[] {
  const { last, record } = form.submission;
  const { status } = record;
  if (form.host.lockWhilePending !== 'trackChanges' || !last) return [];
  if (status !== 'pending' && status !== 'success') return [];
  return form.groups
    .map((group) => group.path)
    .filter(
      (path) =>
        !form.values.isSame(
          getFormPathValue(form.values.current, path),
          getFormPathValue(last.full, path),
          path,
        ),
    );
}
