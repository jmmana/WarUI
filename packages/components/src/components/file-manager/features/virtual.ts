/** Draws only the rows in view of a long folder. */
import { css, html, type ReactiveController } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getRowParts } from '../../../base/row-window.js';
import type { FileManagerState } from '../file-manager-state.js';

export const styles = css`
  .item {
    scroll-margin-block: 2.5rem 0.5rem;
  }
  .tile-row .label {
    min-block-size: 2lh;
  }
  .tile-row .meta {
    min-block-size: 1lh;
  }
`;

const OVERSCAN = 8;

interface Virtual extends ReactiveController {
  /** Height of a row of the list or of the grid, as last measured. */
  heights: { list: number; grid: number };
}

const controllers = new WeakMap<FileManagerState, Virtual>();

const getContent = (host: FileManagerState) =>
  host.shadowRoot?.querySelector<HTMLElement>('.content');

/** Watches the scroll position and the real height of a row. */
export function createController(host: FileManagerState): ReactiveController {
  let frame = 0;
  const onScroll = (event: Event) => {
    if (!(event.target as Element).classList.contains('content')) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => host.requestUpdate());
  };
  const controller: Virtual = {
    heights: { list: 36, grid: 136 },
    hostUpdated() {
      // `scroll` does not bubble: listen in the capture phase.
      host.shadowRoot?.addEventListener('scroll', onScroll, true);
      const isGrid = host.view === 'grid';
      const row = host.shadowRoot?.querySelector<HTMLElement>(
        isGrid ? '.tile-row' : '.row.item',
      );
      const gap = isGrid ? 8 : 0;
      const height = row?.offsetHeight ? row.offsetHeight + gap : 0;
      const view = isGrid ? 'grid' : 'list';
      if (height && Math.abs(height - this.heights[view]) > 0.5) {
        this.heights[view] = height;
        host.requestUpdate();
      }
    },
    hostDisconnected() {
      cancelAnimationFrame(frame);
    },
  };
  controllers.set(host, controller);
  return controller;
}

/** The rows around the viewport, plus the focused one, between spacers. */
export function renderRows(
  host: FileManagerState,
  count: number,
  focused: number,
  key: (index: number) => string,
  draw: (index: number) => unknown,
): unknown {
  const heights = controllers.get(host)?.heights ?? { list: 36, grid: 136 };
  const content = getContent(host);
  const parts = getRowParts(
    count,
    heights[host.view === 'grid' ? 'grid' : 'list'],
    OVERSCAN,
    content?.scrollTop ?? 0,
    content?.clientHeight || 640,
    focused,
  );
  return repeat(
    parts,
    (part, at) => ('gap' in part ? `gap${at}` : key(part.index)),
    (part) =>
      'gap' in part
        ? html`<div role="presentation" style="block-size:${part.gap}px"></div>`
        : draw(part.index),
  );
}
