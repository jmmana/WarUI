/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
/** Windowed rendering of long lists (`virtual`). */
import { css, html } from 'lit';
import { cssomStyle } from '../../../base/cssom-style.js';

type Host = Record<string, any>;

export const styles = css`
  [part='viewport'] {
    overflow: auto;
    max-block-size: var(--_viewport, none);
  }
`;

export function render(host: Host, items: unknown[], role: string): unknown {
  const height = host.maxHeight || 240;
  const start = Math.max(0, Math.floor(host.scrolled / host.itemHeight) - 3);
  const end = start + Math.ceil(height / host.itemHeight) + 6;
  return html`<div
    part="viewport"
    style=${cssomStyle({ '--_viewport': `${height}px` })}
    @scroll=${host.onScroll}
  >
    <div
      style=${cssomStyle({ 'block-size': `${items.length * host.itemHeight}px`, position: 'relative' })}
    >
      <div
        style=${cssomStyle({ position: 'absolute', 'inset-inline': '0', top: `${start * host.itemHeight}px` })}
      >
        ${host.list(items.slice(start, end), role, start, items.length)}
      </div>
    </div>
  </div>`;
}

/** Scrolls the window so an item is in view. */
export function scrollTo(host: Host, id: string): void {
  const index = host.visibleItems().findIndex((i: any) => i.id === id);
  const box = host.renderRoot.querySelector('[part="viewport"]') as HTMLElement | null;
  if (!box) return;
  const top = index * host.itemHeight;
  if (top < box.scrollTop) box.scrollTop = top;
  else if (top + host.itemHeight > box.scrollTop + box.clientHeight)
    box.scrollTop = top + host.itemHeight - box.clientHeight;
  host.scrolled = box.scrollTop;
}
