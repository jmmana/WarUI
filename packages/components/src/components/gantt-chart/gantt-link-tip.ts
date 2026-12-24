/** The words over a link under the pointer: `Design → Build, FS +2d`. */
import { formatLink } from './gantt-link-format.js';
import { getLinkId } from './gantt-link-id.js';
import { getData } from './gantt-state.js';
import type { WarGanttDependency } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const UNITS = { hour: 'h', day: 'd', week: 'w' };

/** `Design → Build, FS +2d`, or your own words. */
export function formatLinkText(
  host: WarGanttChart,
  link: WarGanttDependency,
): string {
  const own = host.linkTooltip;
  if (typeof own === 'function') return own(formatLink(link));
  const { byId } = getData(host).model;
  const name = (id: unknown) => byId.get(String(id))?.task.name ?? '';
  const lag = Number(link.lag);
  const sign = lag > 0 ? '+' : '';
  const unit = UNITS[link.lagUnit ?? 'day'];
  const written = lag ? ` ${sign}${lag}${unit}` : '';
  const type = link.type ?? 'FS';
  return `${name(link.from)} → ${name(link.to)}, ${type}${written}`;
}

/** One box at the pointer; `apply` without a link takes it away. */
export function createLinkTip(host: WarGanttChart) {
  let box: HTMLElement | undefined;
  const apply = (id: string | undefined, event?: PointerEvent): void => {
    box?.remove();
    box = undefined;
    const link =
      id === undefined || host.linkTooltip === false
        ? undefined
        : host.dependencies.find((item) => getLinkId(host, item) === id);
    const frame = host.renderRoot.querySelector<HTMLElement>('.frame');
    if (!link || !frame || !event) return;
    const text = formatLinkText(host, link);
    if (!text) return;
    box = host.ownerDocument.createElement('div');
    box.className = 'link-hover-tip';
    box.setAttribute('role', 'tooltip');
    box.textContent = text;
    const around = frame.getBoundingClientRect();
    box.style.left = `${Math.max(0, event.clientX - around.left + 8)}px`;
    box.style.top = `${Math.max(0, event.clientY - around.top + 12)}px`;
    frame.append(box);
  };
  return { apply };
}
