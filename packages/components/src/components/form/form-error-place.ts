/** Where the line of a field goes, and what it lists (FORM-A05-F03, F04). */
import type { FormController } from './form-controller.js';
import type { FormFieldGroup } from './form-fields.js';
import { getFieldResults } from './form-results.js';
import type { WarFormResult } from './form-rule-types.js';

/** Puts the line of a field where `errorPlacement` says. */
export function renderLinePlacement(
  host: FormController['host'],
  group: FormFieldGroup,
  line: HTMLElement,
): void {
  const place = host.errorPlacement ?? 'below';
  if (place !== 'below') line.setAttribute('data-war-place', place);
  const isAbove = place === 'above';
  const element = group.elements[isAbove ? 0 : group.elements.length - 1]!;
  const set = group.elements.length > 1 ? element.closest('fieldset') : null;
  if (set) {
    const legend = isAbove ? set.querySelector(':scope > legend') : null;
    if (legend) return void legend.after(line);
    return void (isAbove ? set.prepend(line) : set.append(line));
  }
  const label = element.closest('label');
  // A template may hold controls: those stay out of labels and hidden lines.
  const isInside =
    !!label && group.elements.length === 1 && !host.fieldErrorTemplate;
  // Inside its label the line is no part of the field's name.
  if (isInside) line.setAttribute('aria-hidden', 'true');
  if (isAbove) return void element.before(line);
  if (!label) return void element.after(line);
  if (isInside) label.append(line);
  else label.after(line);
}

/** The element of `errorContainer` for a path, while it is on the page. */
export function getErrorContainer(
  host: FormController['host'],
  path: string,
): Element | undefined {
  const own = host.errorContainer;
  const found =
    typeof own === 'function'
      ? own(path)
      : typeof own === 'string'
        ? (host.querySelector(own) ??
          (host.getRootNode() as ParentNode).querySelector(own))
        : own;
  return found?.isConnected ? found : undefined;
}

/** True when the page asked how several messages are shown. */
export const hasListOptions = (host: FormController['host']): boolean =>
  host.showAllErrors !== undefined ||
  host.maxErrorsPerField !== undefined ||
  host.validatorPriority !== undefined;

/** The messages of a field as they are shown: ordered, cut and counted. */
export function getShownMessages(
  form: FormController,
  path: string,
  messages: readonly string[],
): readonly string[] {
  const { host, checks } = form;
  if (!hasListOptions(host)) return [messages.join(' ')];
  const order = host.validatorPriority ?? [];
  const rank = ({ key }: WarFormResult) =>
    order.indexOf(key) + 1 || order.length + 1;
  const sorted = getFieldResults(checks.results, path, messages)
    .sort((first, second) => rank(first) - rank(second))
    .map((result) => result.message);
  const all = [...new Set(sorted)];
  if (host.showAllErrors === false) return all.slice(0, 1);
  const limit = host.maxErrorsPerField || all.length;
  if (all.length <= limit) return all;
  const more = form.text('formMoreErrors', { count: all.length - limit });
  return [...all.slice(0, limit), more];
}

/** Writes one message as text, several as a list that keeps its items. */
export function renderLineMessages(
  line: HTMLElement,
  messages: readonly string[],
): void {
  if (messages.length < 2) {
    line.textContent = messages[0] ?? '';
    return;
  }
  let list = line.querySelector(':scope > ul');
  if (!list) {
    list = line.ownerDocument.createElement('ul');
    line.replaceChildren(list);
  }
  const kept = new Map(
    [...list.children].map((item) => [item.textContent, item]),
  );
  messages.forEach((message, index) => {
    let item = kept.get(message);
    if (!item) {
      item = line.ownerDocument.createElement('li');
      item.textContent = message;
    }
    kept.delete(message);
    if (list.children[index] !== item)
      list.insertBefore(item, list.children[index] ?? null);
  });
  for (const item of kept.values()) item.remove();
}

/** `reserveErrorSpace`: every field has its line before it has a message. */
export function renderReservedLines(
  form: FormController,
  drop: (path: string) => void,
): void {
  const { host } = form;
  const paths = new Set(form.groups.map((group) => group.path));
  for (const line of host.querySelectorAll<HTMLElement>('[data-war-reserve]')) {
    const path = line.dataset['warErrorFor']!;
    if (host.reserveErrorSpace && paths.has(path)) continue;
    // A message on this line is written again on one of its own.
    drop(path);
    line.remove();
  }
  if (!host.reserveErrorSpace) return;
  const owned = new Set(
    [...host.querySelectorAll<HTMLElement>('[data-war-error-for]')].map(
      (line) => line.dataset['warErrorFor'],
    ),
  );
  for (const group of form.groups) {
    const first = group.elements[0]!;
    if (owned.has(group.path) || first.localName.includes('-')) continue;
    const line = host.ownerDocument.createElement('span');
    line.setAttribute('data-war-error', '');
    line.setAttribute('data-war-error-for', group.path);
    line.setAttribute('data-war-reserve', '');
    const container = getErrorContainer(host, group.path);
    if (container) container.append(line);
    else renderLinePlacement(host, group, line);
  }
}
