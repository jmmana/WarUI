/** The warnings panel of DATA-A14-F10 and the list of codes. */
import type { WarDataView } from '@warlockcode/warui';
import {
  loadDataViewWarnings,
  warningCodes,
  type WarDataViewWarning,
} from '@warlockcode/warui/components/data-view/dev-warnings';

export function renderWarnings(
  target: Element,
  element: WarDataView,
  sent: readonly WarDataViewWarning[],
): void {
  const doc = target.ownerDocument;
  const add = <Tag extends keyof HTMLElementTagNameMap>(
    parent: Element,
    tag: Tag,
    text = '',
  ): HTMLElementTagNameMap[Tag] => {
    const node = parent.appendChild(doc.createElement(tag));
    node.textContent = text;
    return node;
  };
  const count = add(target, 'p', '0 warnings');
  count.setAttribute('role', 'status');
  // The role goes around the list: on the list it would orphan the items.
  const region = add(target, 'div');
  region.setAttribute('role', 'log');
  region.setAttribute('aria-label', 'Warnings');
  const log = add(region, 'ul');
  const show = ({ code, message, link }: WarDataViewWarning) => {
    const item = add(log, 'li', `${message.replace(link, '')} `);
    const anchor = add(item, 'a', `${code} documentation`);
    anchor.href = link;
    const total = log.childElementCount;
    count.textContent = `${total} ${total === 1 ? 'warning' : 'warnings'}`;
  };
  sent.forEach(show);
  element.onWarning = show;
  add(target, 'h3', 'Warning codes');
  const list = add(target, 'dl');
  for (const [code, { cause, fix }] of Object.entries(warningCodes)) {
    add(list, 'dt', code).id = code.toLowerCase();
    add(list, 'dd', `${cause} ${fix}`);
  }
  loadDataViewWarnings();
  element.requestUpdate();
  // The codes are drawn after the page loads, so a link to one needs a scroll.
  const linked = doc.location?.hash.slice(1);
  if (linked?.startsWith('wdv-w')) doc.getElementById(linked)?.scrollIntoView();
}
