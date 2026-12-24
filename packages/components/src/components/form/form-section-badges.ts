/** The number of errors on the header of each section (FORM-A05-F21). */
import { GROUP, getFieldset } from './form-field-groups.js';
import type { FormController } from './form-controller.js';
import { getListElement } from './form-group-view.js';
import { getSectionHeader, getSections, SECTIONS } from './form-sections.js';
import type { WarFormErrors } from './form-types.js';

/** The element that shows the messages of a path. */
const getPlace = (form: FormController, path: string) =>
  form.groups.find((group) => group.path === path)?.elements[0] ??
  (path.startsWith(GROUP)
    ? getFieldset(form, path.slice(GROUP.length))
    : path
      ? getListElement(form, path)
      : null);

/** The messages inside each section, by section; empty sections are left out. */
function getBySection(
  form: FormController,
  errors: WarFormErrors,
): Map<HTMLElement, string[]> {
  const found = new Map<HTMLElement, string[]>();
  for (const [path, list] of Object.entries(errors)) {
    const place = getPlace(form, path);
    if (!place) continue;
    for (const section of getSections(form, place))
      found.set(section, [...(found.get(section) ?? []), ...list]);
  }
  return found;
}

/** The words of a header, without the badge we put there. */
function getHeaderText(header: HTMLElement | null): string {
  const copy = header?.cloneNode(true) as HTMLElement | undefined;
  for (const ours of copy?.querySelectorAll(
    '[data-war-badge], [data-war-unseen]',
  ) ?? [])
    ours.remove();
  return copy?.textContent.trim() ?? '';
}

/** `errorsBySection`: the messages by the name of their section. */
export function getErrorsBySection(
  form: FormController,
  errors: WarFormErrors,
): Record<string, string[]> | undefined {
  const found = [...getBySection(form, errors)].map(
    ([section, list]) =>
      [
        section.dataset['warSection'] ||
          section.id ||
          getHeaderText(getSectionHeader(form, section)),
        list,
      ] as const,
  );
  return found.length ? Object.fromEntries(found) : undefined;
}

/** The number for the eye, and the words for the name of the header. */
function setBadge(
  form: FormController,
  header: HTMLElement,
  count: number,
): void {
  let badge = header.querySelector<HTMLElement>(':scope > [data-war-badge]');
  let words = header.querySelector<HTMLElement>(':scope > [data-war-unseen]');
  if (!count) {
    badge?.remove();
    words?.remove();
    return;
  }
  if (!badge || !words) {
    badge = header.ownerDocument.createElement('span');
    badge.setAttribute('data-war-badge', '');
    badge.setAttribute('aria-hidden', 'true');
    words = header.ownerDocument.createElement('span');
    words.setAttribute('data-war-unseen', '');
    header.append(badge, words);
  }
  const text = form.text('formAnnounceCount', { count }).replace(/\.$/, '');
  if (words.textContent === `, ${text}`) return;
  badge.textContent = String(count);
  words.textContent = `, ${text}`;
}

/** Writes or takes off the badges, as `sectionErrorBadges` says. */
export function renderBadges(
  form: FormController,
  errors: WarFormErrors,
): void {
  const isOn = form.host.sectionErrorBadges === true;
  const found = isOn
    ? getBySection(form, errors)
    : new Map<HTMLElement, string[]>();
  for (const section of form.host.querySelectorAll<HTMLElement>(SECTIONS)) {
    const header = getSectionHeader(form, section);
    if (header) setBadge(form, header, found.get(section)?.length ?? 0);
  }
}
