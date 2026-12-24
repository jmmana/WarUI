/** What `liveAnnouncements.strategy` says of the errors (FORM-A05-F12). */
import type { FormController } from './form-controller.js';
import { emitSpeech } from './form-error-speech.js';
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

type Said = ReturnType<typeof getItems>;

/** What the page showed last, and in which language. */
const shown = new WeakMap<FormController, { items: Said; locale: string }>();

/**
 * Says what was added to, or resolved in, the errors the page shows. A held
 * one is neither; a new language adds nothing.
 */
export function handleErrorsSpeech(
  form: FormController,
  errors: WarFormErrors,
): void {
  const items = getItems(form, errors);
  const locale = form.host.locale ?? '';
  const last = shown.get(form);
  shown.set(form, { items, locale });
  const strategy = form.host.liveAnnouncements?.strategy;
  if (!strategy || strategy === 'none' || form.submission.isChecking) return;
  if (last && last.locale !== locale) return;
  const old = last?.items ?? [];
  const same = (a: Said[number]) => (b: Said[number]) =>
    a.path === b.path && a.message === b.message;
  const added = items.find((item) => !old.some(same(item)));
  const fixed = old.find((item) => !items.some(same(item)));
  const named = added ?? fixed;
  if (!named) return;
  const event = added ? 'add' : 'resolve';
  emitSpeech(form, getSpeech(form, strategy, event, items, named), 'polite');
}

/**
 * Reads a new message of the whole form, as an alert: the banner has no role of
 * its own, so this is its one announcement.
 */
export function handleFormErrorSpeech(
  form: FormController,
  before: WarFormErrors,
  now: WarFormErrors,
): void {
  if (form.host.liveAnnouncements?.strategy) return;
  const added = (now[''] ?? []).filter((one) => !before['']?.includes(one));
  if (added.length) emitSpeech(form, added.join(' '), 'assertive');
}
