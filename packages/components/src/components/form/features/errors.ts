/** Error display (loaded with the first message): inline, summary, focus and speech. */
import { GROUP, getMembers } from '../form-field-groups.js';
import { getGroupLabel, renderGroupErrors } from '../form-group-view.js';
import { en } from '@warlockcode/warui-core/i18n/messages/form';
import { registerMessages } from '../../../base/messages.js';
import type { FormController } from '../form-controller.js';
import { lightErrorStyles } from '../form-error-styles.js';
import {
  createShownError,
  focusField,
  getFieldLabel,
  type ShownError,
} from '../form-error-view.js';
import { getFirstInvalid, setFocus } from '../form-focus.js';
import { setRootStyles } from '../form-root-styles.js';
import { renderSummary, type SummaryEntry } from '../form-summary.js';
import type { FormFieldGroup } from '../form-fields.js';
import type { WarFormErrors } from '../form-types.js';
import type { WarForm } from '../war-form.js';

export { styles } from '../form-error-styles.js';
export { renderNotes } from '../form-note-view.js';

registerMessages('form', 'en', en);

const shown = new WeakMap<FormController, Map<string, ShownError>>();
const entries = new WeakMap<
  WarForm,
  { list: SummaryEntry[]; form: FormController }
>();

const getShown = (form: FormController): Map<string, ShownError> => {
  let map = shown.get(form);
  if (!map) shown.set(form, (map = new Map<string, ShownError>()));
  return map;
};

function getEntry(
  form: FormController,
  path: string,
  message: string,
): SummaryEntry {
  if (path.startsWith(GROUP)) {
    const name = path.slice(GROUP.length);
    const first = getMembers(form, name)[0];
    const member = form.groups.find((g) => g.path === first);
    return {
      message,
      label: getGroupLabel(form, name),
      id: member?.elements[0]?.id ?? '',
      focus: () => member && focusField(member),
    };
  }
  const group = form.groups.find((g) => g.path === path);
  if (!group) return { message: path ? `${path}: ${message}` : message };
  return {
    message,
    label: getFieldLabel(group),
    id: group.elements[0]!.id,
    focus: () => focusField(group),
  };
}

/** Messages in the order of the fields, with the form's own first. */
function getEntries(
  form: FormController,
  errors: WarFormErrors,
): SummaryEntry[] {
  const order = ['', ...form.groups.map((group) => group.path)];
  const rank = (path: string) => order.indexOf(path) + 1 || order.length + 1;
  return Object.keys(errors)
    .sort((a, b) => rank(a) - rank(b))
    .flatMap((path) =>
      errors[path]!.map((message) => getEntry(form, path, message)),
    );
}

function renderFieldError(
  form: FormController,
  group: FormFieldGroup,
  message: string,
): void {
  const map = getShown(form);
  const current = map.get(group.path);
  if (current?.message === message && current.element === group.elements[0])
    return;
  current?.restore();
  map.set(group.path, createShownError(form.host, group, message));
}

/** Draws the messages in force and removes the others. */
export function renderFieldErrors(
  form: FormController,
  errors: WarFormErrors,
): void {
  setRootStyles(form.host, lightErrorStyles);
  const map = getShown(form);
  for (const [path, error] of map)
    if (!Object.hasOwn(errors, path) || !error.element.isConnected) {
      error.restore();
      map.delete(path);
    }
  for (const group of form.groups)
    if (Object.hasOwn(errors, group.path))
      renderFieldError(form, group, errors[group.path]!.join(' '));
  renderGroupErrors(form, errors);
  entries.set(form.host, { list: getEntries(form, errors), form });
  form.host.requestUpdate();
}

/** Takes messages off before a check; resolves as each field settles. */
export function closeFieldErrors(
  form: FormController,
  paths: ReadonlySet<string> | undefined,
): Promise<unknown>[] {
  const waits: Promise<unknown>[] = [];
  for (const [path, error] of getShown(form)) {
    if (paths && !paths.has(path)) continue;
    error.restore();
    getShown(form).delete(path);
    const update = (error.element as { updateComplete?: Promise<unknown> })
      .updateComplete;
    if (update) waits.push(update);
  }
  return waits;
}

/** Reads a new message aloud, politely enough not to repeat the field's own. */
export function emitErrorAnnouncement(
  form: FormController,
  path: string,
  list: readonly string[],
): void {
  const group = form.groups.find((g) => g.path === path);
  const message = list.join(' ');
  const label = path.startsWith(GROUP)
    ? getGroupLabel(form, path.slice(GROUP.length))
    : group && getFieldLabel(group);
  form.polite.announce(
    label ? form.text('formErrorItem', { label, message }) : message,
  );
}

/** Says how many problems there are and takes the user to them. */
export async function handleInvalidSubmit(
  form: FormController,
  errors: WarFormErrors,
): Promise<void> {
  const { host } = form;
  renderFieldErrors(form, errors);
  await host.updateComplete;
  const list = getEntries(form, errors);
  const first = list[0];
  if (!first) return;
  const title = form.text('formSummaryTitle', { count: list.length });
  const lead = first.label
    ? form.text('formErrorItem', { ...first })
    : first.message;
  form.live.announce(`${title}. ${lead}`);
  if (host.errorFocus === 'none' || host.focusOnError === false) return;
  if (host.focusFirstInvalid === false) return;
  const summary = host.renderRoot.querySelector<HTMLElement>('.summary');
  if (host.errorFocus === 'summary' && summary) return summary.focus();
  const invalid = getFirstInvalid(form, Object.keys(errors));
  if (invalid === undefined) return summary?.focus();
  // A field bound by a controller has no line of its own: mark it here.
  form.refs.get(invalid)?.setAttribute('aria-invalid', 'true');
  setFocus(form, invalid);
}

/** The summary above the fields, or the messages of the whole form. */
export function render(host: WarForm): unknown {
  const state = entries.get(host);
  return state && renderSummary(state.list, host.errorSummary, state.form.text);
}
