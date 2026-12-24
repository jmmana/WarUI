/** What `liveAnnouncements.strategy` says of the errors (FORM-A05-F12). */
import type { FormController } from './form-controller.js';
import { emitSpeech } from './form-error-speech.js';
import { getDisplayed } from './form-display.js';
import { getFieldLabel } from './form-label.js';
import type { SummaryEntry } from './form-summary.js';
import { renderTemplate } from './form-template.js';
import type { WarFormErrors } from './form-types.js';

const MOST = 10;

type Item = Pick<SummaryEntry, 'label' | 'message'>;

const getLine = (form: FormController, { label, message }: Item): string =>
  label ? form.text('formErrorItem', { label, message }) : message;

/** Each message, cut after ten with how many are left out. */
function getFullList(form: FormController, items: readonly Item[]): string {
  const lines = items.slice(0, MOST).map((item) => getLine(form, item));
  const left = items.length - MOST;
  if (left > 0) lines.push(form.text('formMoreErrors', { count: left }));
  return lines.join(' ');
}

/** The words of one event, as the strategy and the templates say. */
function getSpeech(
  form: FormController,
  strategy: string,
  event: 'add' | 'resolve' | 'submit',
  items: readonly Item[],
  named: Item | undefined,
): string {
  const count = items.length;
  const own = form.host.liveAnnouncements?.templates?.[event];
  const slots = {
    count,
    label: named?.label ?? '',
    message: named?.message ?? '',
  };
  const written = own && renderTemplate(own, slots, { path: '' });
  if (written) return written;
  if (strategy === 'full' && count) return getFullList(form, items);
  const total = form.text('formAnnounceCount', { count });
  if (strategy !== 'count-and-field' || !named) return total;
  if (event !== 'resolve') return `${total} ${getLine(form, named)}`;
  const label = named.label ?? '';
  return `${form.text('formAnnounceFixed', { label })} ${total}`;
}

/** What a stopped submit says; undefined keeps the usual words. */
export function getSubmitSpeech(
  form: FormController,
  items: readonly Item[],
): string | undefined {
  const options = form.host.liveAnnouncements;
  const asked = options?.onSubmitStrategy ?? 'same';
  const strategy = asked === 'same' ? options?.strategy : asked;
  if (!strategy && !options?.templates?.submit) return undefined;
  if (strategy === 'none') return '';
  return getSpeech(form, strategy ?? '', 'submit', items, items[0]);
}

const getItems = (form: FormController, errors: WarFormErrors) =>
  Object.entries(errors).flatMap(([path, list]) => {
    const group = form.groups.find((other) => other.path === path);
    const label = group ? getFieldLabel(group) : undefined;
    return list.map((message) => ({ path, label, message }));
  });

/** Says what a change of the errors added or resolved. */
export function handleErrorsSpeech(
  form: FormController,
  before: WarFormErrors,
  now: WarFormErrors,
): void {
  const strategy = form.host.liveAnnouncements?.strategy;
  if (!strategy || strategy === 'none' || form.submission.isChecking) return;
  const items = getItems(form, getDisplayed(form, now));
  const old = getItems(form, before);
  const same = (a: { path: string; message: string }) => (b: typeof a) =>
    a.path === b.path && a.message === b.message;
  const added = items.find((item) => !old.some(same(item)));
  const fixed = old.find((item) => !items.some(same(item)));
  if (added)
    emitSpeech(form, getSpeech(form, strategy, 'add', items, added), 'polite');
  else if (fixed)
    emitSpeech(
      form,
      getSpeech(form, strategy, 'resolve', items, fixed),
      'polite',
    );
}
