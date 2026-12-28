/**
 * What a modal popup adds for screen readers: the month as a heading in the
 * dialog's name, and an inert page behind it.
 * Roadmap IDs: DATE-A16-F03, F10.
 */
import type { DateTimePickerHost } from '../date-time-picker-host.js';

/** Elements this picker made inert, to be given back. */
const covered = new WeakMap<DateTimePickerHost, Element[]>();

/** Live regions stay readable: an app's announcer speaks through them. */
const KEPT =
  'script, style, [aria-live], [role=status], [role=alert], [role=log]';

/** Makes everything outside the picker inert, up to the body. */
function setInert(host: Element): Element[] {
  const made: Element[] = [];
  let node: Node | undefined = host;
  while (node && node !== node.ownerDocument?.body) {
    const parent: ParentNode | null = node.parentNode;
    for (const sibling of parent?.children ?? [])
      if (
        sibling !== node &&
        !sibling.matches(KEPT) &&
        !sibling.hasAttribute('inert')
      ) {
        sibling.setAttribute('inert', '');
        made.push(sibling);
      }
    node = parent instanceof ShadowRoot ? parent.host : (parent ?? undefined);
  }
  return made;
}

/** Gives the page back. */
export function handleModalRelease(host: DateTimePickerHost): void {
  for (const element of covered.get(host) ?? [])
    element.removeAttribute('inert');
  covered.delete(host);
}

/** Follows the popup: names the month and covers the page while it is open and modal. */
export function syncModalPopup(host: DateTimePickerHost): void {
  if (
    !host.open ||
    !host.modalPopup ||
    host.display !== 'popup' ||
    !host.isConnected
  ) {
    handleModalRelease(host);
    return;
  }
  const heading = host.shadowRoot?.querySelector('[data-month-heading]');
  const title = host.shadowRoot?.querySelector('[part=popup] [part=title]');
  const text = title?.textContent.trim() ?? '';
  if (heading && heading.textContent !== text) heading.textContent = text;
  if (!covered.has(host)) covered.set(host, setInert(host));
}
