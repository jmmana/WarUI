/** The full text of a cut cell, shown on focus and closed with Escape. */
import {
  formatBarLabel,
  formatCell,
  getColumns,
  getHeaderText,
} from './gantt-cells.js';
import { GanttFormat } from './gantt-format.js';
import { getData } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const isCut = (element: Element | null): boolean =>
  !!element && element.scrollWidth > element.clientWidth;

/** What the focused cell hides, or an empty string. */
function getHiddenText(host: WarGanttChart, cell: HTMLElement): string {
  const id = cell.closest<HTMLElement>('.row')?.dataset['id'];
  const node = id ? getData(host).model.byId.get(id) : undefined;
  if (!node) return '';
  const fmt = new GanttFormat(host.languageTag);
  if (cell.classList.contains('lane')) return formatBarLabel(host, node, fmt);
  const isStackedName =
    host.layoutMode === 'stacked' && cell.classList.contains('name');
  // A stacked list has names only: say the other columns here.
  if (isStackedName)
    return getColumns(host)
      .map((column) => {
        const value = formatCell(host, node, column, fmt);
        return value && `${getHeaderText(column, fmt)}: ${value}`;
      })
      .filter(Boolean)
      .join('\n');
  const value = cell.querySelector('.text');
  const head = host.renderRoot.querySelector(
    `[role="treegrid"] .head .cell:nth-child(${Number(cell.dataset['col']) + 1})`,
  );
  const isHeadCut = !!head && head.scrollHeight > head.clientHeight;
  if (!isCut(value) && !isHeadCut) return '';
  const text = (value?.textContent ?? '').trim();
  return isHeadCut ? `${head.textContent.trim()}: ${text}` : text;
}

/** The box below a cell, kept inside the chart. */
function applyPlace(
  host: WarGanttChart,
  box: HTMLElement,
  cell: HTMLElement,
): void {
  const chart = host.getBoundingClientRect();
  const at = cell.getBoundingClientRect();
  const left = Math.max(4, at.left - chart.left);
  box.style.left = `${Math.min(left, chart.width - box.offsetWidth - 4)}px`;
  const below = at.bottom - chart.top;
  const fits = below + box.offsetHeight <= chart.height;
  const top = fits ? below : at.top - chart.top - box.offsetHeight;
  box.style.top = `${Math.max(0, top)}px`;
}

/** Shows and hides the box as focus moves; returns how to stop. */
export function createTooltip(host: WarGanttChart) {
  const box = host.ownerDocument.createElement('div');
  box.className = 'full-text';
  box.setAttribute('role', 'tooltip');
  box.setAttribute('part', 'tooltip');
  box.hidden = true;
  const handleFocus = (event: Event) => {
    const target = event.composedPath()[0] as HTMLElement;
    const cell = target.closest?.<HTMLElement>('.cell, .lane');
    const isOn = host.hasAttribute('data-layout');
    box.textContent = cell && isOn ? getHiddenText(host, cell) : '';
    box.hidden = !box.textContent;
    if (!box.hidden) applyPlace(host, box, cell!);
  };
  const handleBlur = () => (box.hidden = true);
  const handleKey = (event: Event) => {
    if ((event as KeyboardEvent).key !== 'Escape' || box.hidden) return;
    event.stopPropagation();
    box.hidden = true;
  };
  const root = host.renderRoot;
  const listeners: [string, (event: Event) => void, boolean][] = [
    ['focusin', handleFocus, false],
    ['focusout', handleBlur, false],
    ['keydown', handleKey, true],
  ];
  return {
    start() {
      root.append(box);
      for (const [type, run, isEarly] of listeners)
        root.addEventListener(type, run, isEarly);
    },
    stop() {
      box.remove();
      for (const [type, run, isEarly] of listeners)
        root.removeEventListener(type, run, isEarly);
    },
  };
}
