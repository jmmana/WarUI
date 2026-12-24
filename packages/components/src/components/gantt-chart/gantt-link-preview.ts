/** While a link is being made: the target marked, and why it would be refused. */
import type { GanttLinkType } from '@warlockcode/warui-core/gantt/types';
import { handleAnnounce } from './gantt-announce.js';
import { getLinkProblem } from './gantt-link-validate.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export interface LinkTarget {
  from: string;
  to: string;
  type: GanttLinkType;
  /** The row whose bar is marked. */
  row: string;
}

interface Shown {
  key: string;
  rule: unknown;
  marked?: Element | undefined;
  tip?: HTMLElement | undefined;
}

const previews = new WeakMap<WarGanttChart, Shown>();

/** Takes the mark and the words away. */
export function handleLinkPreviewEnd(host: WarGanttChart): void {
  const shown = previews.get(host);
  shown?.marked?.classList.remove('link-valid', 'link-invalid');
  shown?.tip?.remove();
  previews.delete(host);
}

/** The words of a refusal under the bar, inside the timeline. */
function renderTip(host: WarGanttChart, bar: Element, text: string) {
  const frame = host.renderRoot.querySelector<HTMLElement>('.frame')!;
  const tip = host.ownerDocument.createElement('div');
  tip.className = 'link-tip';
  tip.setAttribute('role', 'tooltip');
  tip.textContent = text;
  const [box, around] = [
    bar.getBoundingClientRect(),
    frame.getBoundingClientRect(),
  ];
  tip.style.left = `${Math.max(0, box.left - around.left)}px`;
  tip.style.top = `${box.bottom - around.top + 4}px`;
  frame.append(tip);
  return tip;
}

/**
 * Marks the bar of `target` as fine or refused. It is judged again only when
 * the target, the type or the rule changes.
 */
export function syncLinkPreview(
  host: WarGanttChart,
  target: LinkTarget | undefined,
): void {
  if (!target) return handleLinkPreviewEnd(host);
  const key = JSON.stringify([target.from, target.to, target.type]);
  const old = previews.get(host);
  const bar =
    host.renderRoot.querySelector(
      `.bar[data-id="${CSS.escape(target.row)}"]:not(.origin)`,
    ) ?? undefined;
  if (old?.key === key && old.rule === host.validateLink) {
    // A row drawn again, as autoscroll does, gets its mark back.
    if (old.marked !== bar)
      bar?.classList.add(old.tip ? 'link-invalid' : 'link-valid');
    old.marked = bar;
    return;
  }
  handleLinkPreviewEnd(host);
  const reason = getLinkProblem(host, target);
  bar?.classList.add(reason ? 'link-invalid' : 'link-valid');
  const tip = reason && bar ? renderTip(host, bar, reason) : undefined;
  previews.set(host, { key, rule: host.validateLink, marked: bar, tip });
  if (reason) handleAnnounce(host, reason);
}
