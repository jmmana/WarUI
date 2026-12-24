/** Error display (loaded with the first message): inline, summary, focus and speech. */
import { emitSpeech } from '../form-error-speech.js';
import { getFieldLabel } from '../form-label.js';
import { getShownMessages, renderReservedLines } from '../form-error-place.js';
import { GROUP } from '../form-field-groups.js';
import { isShown } from '../form-modes.js';
import { getGroupLabel, renderGroupErrors } from '../form-group-view.js';
import { en } from '@warlockcode/warui-core/i18n/messages/form';
import { registerMessages } from '../../../base/messages.js';
import type { FormController } from '../form-controller.js';
import { lightErrorStyles } from '../form-error-styles.js';
import { createShownError, type ShownError } from '../form-error-view.js';
import {
  getActiveElement,
  getFirstInvalid,
  setFocus,
} from '../form-focus.js';
import { setRootStyles } from '../form-root-styles.js';
import {
  getSummaryOptions,
  renderSummary,
  type SummaryEntry,
} from '../form-summary.js';
import { getEntries } from '../form-summary-entries.js';
import {
  SUMMARY_CHANGE,
  WarFormErrorSummary,
} from '../war-form-error-summary.js';
import type { WarFormSummaryItem } from '../form-option-types.js';
import type { FormFieldGroup } from '../form-fields.js';
import type { WarFormErrors } from '../form-types.js';
import type { WarForm } from '../war-form.js';

export { styles } from '../form-error-styles.js';
export { renderNotes } from '../form-note-view.js';

registerMessages('form', 'en', en);

const shown = new WeakMap<FormController, Map<string, ShownError>>();
const entries = new WeakMap<
  WarForm,
  { list: SummaryEntry[]; warnings: SummaryEntry[]; form: FormController }
>();

const getShown = (form: FormController): Map<string, ShownError> => {
  let map = shown.get(form);
  if (!map) shown.set(form, (map = new Map<string, ShownError>()));
  return map;
};

function renderFieldError(
  form: FormController,
  group: FormFieldGroup,
  messages: readonly string[],
): void {
  const map = getShown(form);
  const current = map.get(group.path);
  if (current && current.element === group.elements[0]) {
    if (current.message === messages.join(' ')) return;
    if (current.update) return current.update(messages);
  }
  current?.restore();
  map.set(group.path, createShownError(form.host, group, messages));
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
  renderReservedLines(form, (path) => {
    map.get(path)?.restore();
    map.delete(path);
  });
  for (const group of form.groups) {
    const found = errors[group.path];
    if (!Object.hasOwn(errors, group.path) || !found) continue;
    const messages = getShownMessages(form, group.path, found);
    renderFieldError(form, group, messages);
  }
  renderGroupErrors(form, errors);
  setEntries(form, errors);
}

function setEntries(form: FormController, errors: WarFormErrors): void {
  const { notes } = form.checks;
  const warnings = Object.fromEntries(
    Object.keys(isShown(form) ? notes.found : {}).map((path) => [
      path,
      notes.get(path, 'warning').map((note) => note.message),
    ]),
  );
  const hadFocus = isSummaryFocused(form.host);
  entries.set(form.host, {
    ...getListed(form, errors),
    warnings: getEntries(form, warnings),
    form,
  });
  if (hadFocus && !Object.keys(errors).length) void setKeptFocus(form);
  form.host.requestUpdate();
  form.host.dispatchEvent(new Event(SUMMARY_CHANGE));
}

/** The errors the summary lists: none before a submit with `showOn`. */
function getListed(
  form: FormController,
  errors: WarFormErrors,
): { list: SummaryEntry[] } {
  const { showOn, perField } = getSummaryOptions(form.host.errorSummary);
  if (showOn === 'submit' && !form.submission.submitCount) return { list: [] };
  const list = getEntries(form, errors);
  if (perField !== 'first') return { list };
  return {
    list: list.filter(
      (entry, at) => list.findIndex((one) => one.path === entry.path) === at,
    ),
  };
}

/** Whether the focus is in the summary of the form or in the page's own. */
function isSummaryFocused(host: WarForm): boolean {
  const active = getActiveElement(host.ownerDocument);
  if (!active) return false;
  const own = getOwnSummary(host)?.renderRoot;
  return [host.renderRoot, own].some(
    (root) => root?.querySelector('.summary')?.contains(active) ?? false,
  );
}

/** The summary is leaving with the focus in it: the first field takes it. */
async function setKeptFocus(form: FormController): Promise<void> {
  await form.host.updateComplete;
  const first = form.groups[0]?.elements[0];
  first?.focus();
}

/** Takes messages off before a check; resolves as each field settles. */
export function closeFieldErrors(
  form: FormController,
  paths: ReadonlySet<string> | undefined,
): Promise<unknown>[] {
  const waits: Promise<unknown>[] = [];
  for (const [path, error] of getShown(form)) {
    // A line of the form's own counts in no validity: it is updated in place.
    if ((paths && !paths.has(path)) || error.update) continue;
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
  emitSpeech(
    form,
    label ? form.text('formErrorItem', { label, message }) : message,
    'polite',
  );
}

/** Says how many problems there are and takes the user to them. */
export async function handleInvalidSubmit(
  form: FormController,
  errors: WarFormErrors,
  isFocusWanted = true,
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
  emitSpeech(form, `${title}. ${lead}`, 'assertive');
  if (!isFocusWanted) return;
  if (host.errorFocus === 'none' || host.focusOnError === false) return;
  if (host.focusFirstInvalid === false) return;
  const summary = host.renderRoot.querySelector<HTMLElement>('.summary');
  const own = getOwnSummary(host);
  if (own && (await own.focusList())) return;
  const isAsked =
    typeof host.errorSummary === 'object' &&
    getSummaryOptions(host.errorSummary).enabled;
  if ((isAsked || host.errorFocus === 'summary') && summary)
    return summary.focus();
  const invalid = getFirstInvalid(form, Object.keys(errors));
  if (invalid === undefined) return summary?.focus();
  // A field bound by a controller has no line of its own: mark it here.
  form.refs.get(invalid)?.setAttribute('aria-invalid', 'true');
  setFocus(form, invalid);
}

/** The `<war-form-error-summary>` of a form, when the page has one. */
function getOwnSummary(host: WarForm): WarFormErrorSummary | undefined {
  const root = host.getRootNode() as Document;
  return [
    ...host.querySelectorAll('war-form-error-summary'),
    ...root.querySelectorAll('war-form-error-summary'),
  ].find((one) => (one as WarFormErrorSummary).form === host) as
    WarFormErrorSummary | undefined;
}

/** What the summary lists now, errors first. */
function getItems(host: WarForm): WarFormSummaryItem[] {
  const state = entries.get(host);
  const list = (
    found: readonly SummaryEntry[],
    severity: WarFormSummaryItem['severity'],
  ) =>
    found.map(({ path, message, label }) => ({
      path,
      message,
      label,
      severity,
    }));
  return [
    ...list(state?.list ?? [], 'error'),
    ...list(state?.warnings ?? [], 'warning'),
  ];
}

WarFormErrorSummary.draw = (host, hasWarnings) => {
  const state = entries.get(host);
  return (
    state &&
    renderSummary(
      state.list,
      state.warnings,
      // The options of the form, in the place the page chose.
      {
        ...(typeof host.errorSummary === 'object' && host.errorSummary),
        enabled: true,
        includeWarnings: hasWarnings,
      },
      state.form.text,
    )
  );
};

/** The summary above or below the fields, or the messages of the whole form. */
export function render(host: WarForm): unknown {
  const state = entries.get(host);
  const { enabled, position } = getSummaryOptions(host.errorSummary);
  host.toggleAttribute(
    'data-war-summary-below',
    enabled && position === 'bottom',
  );
  if (!('summary' in host))
    Object.defineProperty(host, 'summary', { get: () => getItems(host) });
  return (
    state &&
    renderSummary(
      state.list,
      state.warnings,
      host.errorSummary,
      state.form.text,
    )
  );
}
