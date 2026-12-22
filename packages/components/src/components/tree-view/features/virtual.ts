/** Draws only the rows in view (past 500 rows, or with `virtual`). */
import { css, html, type ReactiveController } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { fixedRowWindow } from '../../../base/row-window.js';
import type { TreeViewRow } from '../tree-view-data.js';
import type { TreeViewHost } from '../tree-view-host.js';

export const styles = css`
  :host([virtual]) [part='tree'],
  [part='tree']:has(> [data-spacer]) {
    overflow: auto;
    max-block-size: var(--war-tree-view-max-height, 24rem);
    overscroll-behavior: contain;
  }
`;

const OVERSCAN = 8;

interface Virtual extends ReactiveController {
  height: number;
}

const controllers = new WeakMap<TreeViewHost, Virtual>();

const getTree = (host: TreeViewHost) =>
  host.shadowRoot?.querySelector<HTMLElement>('[part="tree"]');

/** Watches the scroll position and the real height of a row. */
export function createController(host: TreeViewHost): ReactiveController {
  let frame = 0;
  const onScroll = (event: Event) => {
    if ((event.target as Element).getAttribute('part') !== 'tree') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => host.requestUpdate());
  };
  const controller: Virtual = {
    height: 32,
    hostUpdated() {
      // `scroll` does not bubble: listen in the capture phase.
      host.shadowRoot?.addEventListener('scroll', onScroll, true);
      const row = host.shadowRoot?.querySelector<HTMLElement>('.row');
      const height = row?.offsetHeight;
      if (height && Math.abs(height - this.height) > 0.5) {
        this.height = height;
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
  host: TreeViewHost,
  rows: readonly TreeViewRow[],
  focused: number,
  draw: (row: TreeViewRow) => unknown,
): unknown {
  const height = controllers.get(host)?.height ?? 32;
  const tree = getTree(host);
  const { start, end } = fixedRowWindow(
    rows.length,
    height,
    OVERSCAN,
    tree?.scrollTop ?? 0,
    tree?.clientHeight || 24 * 16,
  );
  const from = Math.min(start, Math.max(0, rows.length - OVERSCAN * 2));
  const shown: number[] = [];
  for (let index = from; index < end; index++) shown.push(index);
  // The focused row stays in the page, or scrolling would drop the focus.
  if (focused >= 0 && focused < from) shown.unshift(focused);
  if (focused >= end) shown.push(focused);
  const parts: { key: string; row?: TreeViewRow; size?: number }[] = [];
  let next = 0;
  for (const index of [...shown, rows.length]) {
    if (index > next)
      parts.push({ key: `gap${parts.length}`, size: (index - next) * height });
    const row = rows[index];
    if (row) parts.push({ key: `row:${row.key}`, row });
    next = index + 1;
  }
  return repeat(
    parts,
    (part) => part.key,
    (part) =>
      part.row
        ? draw(part.row)
        : html`<div
            data-spacer
            role="presentation"
            style="block-size:${part.size}px"
          ></div>`,
  );
}
