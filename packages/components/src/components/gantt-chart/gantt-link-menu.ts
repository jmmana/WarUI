/** The menu of one link, where the pointer asked for it. */
import { GanttFormat } from './gantt-format.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Listeners of the open menu of each chart. */
const listeners = new WeakMap<WarGanttChart, AbortController>();

/** Takes the menu away; `isDone` gives the focus back to the chart. */
export function closeLinkMenu(host: WarGanttChart, isDone = false): void {
  const menu = host.renderRoot.querySelector('.link-menu');
  // Before anything moves: removing a focused menu reports a focus that left.
  listeners.get(host)?.abort();
  listeners.delete(host);
  if (!menu) return;
  // Focus first: the menu that leaves with it would drop it on the page.
  if (isDone)
    host.renderRoot
      .querySelector<HTMLElement>('.root')!
      .focus({ preventScroll: true });
  menu.remove();
}

/** Closes the menu for a press outside the chart or a focus that leaves it. */
function handleLeave(host: WarGanttChart, menu: HTMLElement): void {
  const press = (event: Event) => {
    if (!event.composedPath().includes(menu)) closeLinkMenu(host);
  };
  const controller = new AbortController();
  const { signal } = controller;
  listeners.set(host, controller);
  host.ownerDocument.addEventListener('pointerdown', press, {
    capture: true,
    signal,
  });
  menu.addEventListener(
    'focusout',
    (event) => {
      if (!menu.contains(event.relatedTarget as Node | null))
        closeLinkMenu(host);
    },
    { signal },
  );
}

/** The item of the menu, which deletes the link. */
function renderItem(host: WarGanttChart, remove: () => void): HTMLElement {
  const item = host.ownerDocument.createElement('button');
  item.type = 'button';
  item.setAttribute('role', 'menuitem');
  item.textContent = new GanttFormat(host.languageTag).text('DeleteLink');
  item.addEventListener('click', () => {
    closeLinkMenu(host, true);
    remove();
  });
  return item;
}

/** A menu with one item, to delete the link. */
export function openLinkMenu(
  host: WarGanttChart,
  event: MouseEvent,
  remove: () => void,
): void {
  closeLinkMenu(host);
  const frame = host.renderRoot.querySelector<HTMLElement>('.frame')!;
  const box = frame.getBoundingClientRect();
  const menu = host.ownerDocument.createElement('div');
  menu.className = 'link-menu';
  menu.setAttribute('role', 'menu');
  menu.style.left = `${event.clientX - box.left}px`;
  menu.style.top = `${event.clientY - box.top}px`;
  menu.addEventListener('keydown', (key) => {
    key.stopPropagation();
    if (key.key === 'Escape') closeLinkMenu(host, true);
  });
  // A press on the item must not take the focus from it before the click.
  menu.addEventListener('mousedown', (press) => press.preventDefault());
  const item = renderItem(host, remove);
  menu.append(item);
  frame.append(menu);
  item.focus();
  handleLeave(host, menu);
}
