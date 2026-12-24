/** The menu of one link, where the pointer asked for it. */
import { GanttFormat } from './gantt-format.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Takes the menu away. */
export function closeLinkMenu(host: WarGanttChart): void {
  host.renderRoot.querySelector('.link-menu')?.remove();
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
  const item = host.ownerDocument.createElement('button');
  item.type = 'button';
  item.setAttribute('role', 'menuitem');
  item.textContent = new GanttFormat(host.languageTag).text('DeleteLink');
  item.addEventListener('click', () => {
    closeLinkMenu(host);
    remove();
  });
  menu.addEventListener('keydown', (key) => {
    key.stopPropagation();
    if (key.key === 'Escape') closeLinkMenu(host);
  });
  menu.append(item);
  frame.append(menu);
  item.focus();
}
