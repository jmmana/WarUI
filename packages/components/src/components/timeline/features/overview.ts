import { html } from 'lit';
import type { WarTimelineItem } from '../timeline-core.js';

interface Host {
  extent(items: readonly WarTimelineItem[]): [number, number];
  scroller: HTMLElement | null;
  orientation: string;
  scrollToDate(date: number): boolean;
}

/** Overview: a minimap of the whole timeline with the visible lens. */
export function render(host: Host, items: WarTimelineItem[]) {
  const [from, to] = host.extent(items);
  const share = (t: number) => ((t - from) / (to - from)) * 100;
  const box = host.scroller;
  const horizontal = host.orientation === 'horizontal';
  const total = (horizontal ? box?.scrollWidth : box?.scrollHeight) || 1;
  const start =
    (horizontal ? Math.abs(box?.scrollLeft ?? 0) : (box?.scrollTop ?? 0)) /
    total;
  const size =
    ((horizontal ? box?.clientWidth : box?.clientHeight) || total) / total;
  return html`<div
    part="overview"
    aria-hidden="true"
    @click=${(event: MouseEvent) => {
      const rect = (event.currentTarget as Element).getBoundingClientRect();
      host.scrollToDate(
        from + ((event.clientX - rect.left) / rect.width) * (to - from),
      );
    }}
  >
    ${items.slice(0, 500).map((i) => html`<span data-css="inset-inline-start:${share(i.start)}%;inline-size:${share(i.end ?? i.start) - share(i.start)}%"></span>`)}
    <div
      part="lens"
      data-css="inset-inline-start:${start * 100}%;inline-size:${Math.min(1, size) * 100}%"
    ></div>
  </div>`;
}
