/** `show-size-badge`: the size written over the box. */
import { html, nothing } from 'lit';
import { getResizableBoxHost } from '../resizable-box-host.js';
import type { WarResizableBoxSize } from '../resizable-box-types.js';
import type { WarResizableBox } from '../war-resizable-box.js';

/** Renders the size badge. */
export function render(
  element: WarResizableBox,
  size: WarResizableBoxSize,
): unknown {
  const host = getResizableBoxHost(element);
  const shown =
    host.showSizeBadge === 'always' ||
    (host.showSizeBadge === 'while-resizing' && host.resizing);
  if (!shown) return nothing;
  const format = (value: number) =>
    (host as unknown as { format(value: number): string }).format(
      Math.round(value),
    );
  return html`<span part="badge" aria-hidden="true"
    >${format(size.width)} × ${format(size.height)}</span
  >`;
}
