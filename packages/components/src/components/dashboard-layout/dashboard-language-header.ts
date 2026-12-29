/** Long labels in a narrow header: actions become icons, then move into a menu. */
import type { DashboardLanguageView } from './dashboard-language-panels.js';

const getActions = (header: Element) => [
  ...header.querySelectorAll<HTMLElement>(
    ':scope > .action, .overflow .action',
  ),
];

const getDirect = (header: Element) => [
  ...header.querySelectorAll<HTMLElement>(
    ':scope > .action, :scope > .overflow',
  ),
];

const isOverflowing = (header: Element) =>
  header.scrollWidth > header.clientWidth + 1;

/** Shows each action as its icon, or the first letter, and keeps its name. */
function applyCompact(header: Element, isCompact: boolean): void {
  for (const action of getActions(header)) {
    const label = action.textContent ?? '';
    action.toggleAttribute('data-compact', isCompact);
    if (!isCompact) {
      action.removeAttribute('data-icon');
      action.removeAttribute('aria-label');
      continue;
    }
    action.dataset['icon'] ??= [...label.trim()][0] ?? '•';
    action.setAttribute('aria-label', label);
  }
}

/** Opens or closes the menu of the actions that did not fit, in their own order. */
function toggleMenu(header: Element, more: HTMLElement): void {
  const open = header.querySelector('.war-more-menu');
  if (open) {
    open.remove();
    more.setAttribute('aria-expanded', 'false');
    return;
  }
  const document = header.ownerDocument;
  const menu = document.createElement('div');
  menu.className = 'war-more-menu';
  for (const action of getActions(header)) {
    const entry = document.createElement('button');
    entry.type = 'button';
    entry.textContent = action.textContent;
    entry.disabled = (action as HTMLButtonElement).disabled;
    entry.addEventListener('click', () => {
      toggleMenu(header, more);
      more.focus();
      action.click();
    });
    menu.append(entry);
  }
  menu.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key !== 'Escape') return;
    toggleMenu(header, more);
    more.focus();
  });
  header.append(menu);
  more.setAttribute('aria-expanded', 'true');
  menu.querySelector('button')?.focus();
}

function createMore(header: Element): HTMLElement {
  const more = header.ownerDocument.createElement('button');
  more.type = 'button';
  more.className = 'war-more';
  more.textContent = '…';
  more.setAttribute('aria-expanded', 'false');
  more.addEventListener('pointerdown', (event) => event.stopPropagation());
  more.addEventListener('click', () => toggleMenu(header, more));
  return more;
}

function syncHeader(view: DashboardLanguageView, header: Element): void {
  const { actionLabelMode: mode = 'auto', headerActionsOverflow = true } =
    view.options;
  for (const node of getDirect(header)) node.removeAttribute('data-collapsed');
  applyCompact(header, mode === 'icon');
  if (mode === 'auto' && isOverflowing(header)) applyCompact(header, true);
  let more = header.querySelector<HTMLElement>(':scope > .war-more');
  const isCollapsed =
    headerActionsOverflow &&
    getActions(header).length > 0 &&
    isOverflowing(header);
  if (!isCollapsed) {
    more?.remove();
    header.querySelector('.war-more-menu')?.remove();
    return;
  }
  for (const node of getDirect(header))
    node.toggleAttribute('data-collapsed', true);
  if (!more) {
    more = createMore(header);
    header.insertBefore(more, header.querySelector(':scope > .grip'));
  }
  more.setAttribute('aria-label', view.formatText('dashMore'));
}

/** Fits the actions of every panel header into the room it has. */
export function syncHeaders(view: DashboardLanguageView): void {
  const root = view.host.shadowRoot!;
  for (const header of root.querySelectorAll('header'))
    syncHeader(view, header);
  for (const summary of root.querySelectorAll('.overflow > summary'))
    summary.setAttribute('aria-label', view.formatText('dashMore'));
}

/** Gives the headers back as they were. */
export function closeHeaders(view: DashboardLanguageView): void {
  for (const header of view.host.shadowRoot!.querySelectorAll('header')) {
    applyCompact(header, false);
    for (const node of getDirect(header))
      node.removeAttribute('data-collapsed');
    header.querySelector('.war-more')?.remove();
    header.querySelector('.war-more-menu')?.remove();
  }
}
