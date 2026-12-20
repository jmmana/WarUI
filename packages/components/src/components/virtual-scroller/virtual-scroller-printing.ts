import { html, nothing } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { handleContent } from './virtual-scroller-search.js';

/** Handles onAfterPrint callback for WarVirtualScroller. */
export function handleAfterPrint(host: VirtualScrollerHost): void {
  if (!host.printing) return;
  host.printing = false;
  host.requestUpdate();
  void host.updateComplete.then(() => {
    setScroll(host, host.printScroll);
    if (host.focusInside && host.focusKey !== undefined)
      void host.focusItem(host.focusKey);
    host.send('afterprint', { offset: host.printScroll });
  });
}

/** Executes renderForPrint for WarVirtualScroller. */
export async function renderForPrint(host: VirtualScrollerHost): Promise<boolean> {
  await host.beforePrintHook?.();
  host.onBeforePrint();
  return host.updateComplete;
}

/** Executes endPrint for WarVirtualScroller. */
export function handleEndPrint(host: VirtualScrollerHost): void {
  host.onAfterPrint();
}

/** Executes printSpan for WarVirtualScroller. */
export function handlePrintSpan(host: VirtualScrollerHost): { from: number; to: number; truncated: boolean } {
  const total = host.totalItems;
  const r = handleRangeOf(host);
  let [from, to] =
    host.printMode === 'visible'
      ? [r.visibleStart, r.visibleEnd]
      : host.printMode === 'custom-range' && host.printRange
        ? host.printRange
        : [0, total];
  from = Math.max(0, Math.min(total, from));
  to = Math.max(from, Math.min(total, to));
  if ((host.printMode as string) === 'all')
    return { from, to, truncated: false };
  const cap = from + Math.max(1, host.printMaxItems);
  return { from, to: Math.min(to, cap), truncated: to > cap };
}

/** Executes renderPrint for WarVirtualScroller. */
export function renderPrint(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  if (!host.printing) return nothing;
  const { from, to, truncated } = handlePrintSpan(host);
  const rows = Array.from({ length: to - from }, (_, k) => from + k);
  const note = truncated
    ? html`<p class="printnote">
        ${host.t('printTruncated', { max: host.printMaxItems, total: host.totalItems })}
      </p>`
    : nothing;
  if (host.layout === 'grid') {
    const cols = Array.from({ length: host.columnCount }, (_, c) => c);
    const head = rows.filter((r) => r < host.headerRows);
    const body = rows.filter((r) => r >= host.headerRows);
    const line = (r: number, tag: 'th' | 'td') =>
      html`<tr>
        ${cols.map((c) => (tag === 'th' ? html`<th scope="col">${host.renderCell?.(r, c) ?? `${r},${c}`}</th>` : html`<td>${host.renderCell?.(r, c) ?? `${r},${c}`}</td>`))}
      </tr>`;
    return html`<div class="printout" part="print">
      <table>
        <thead class="printhead">
          ${head.map((r) => line(r, 'th'))}
        </thead>
        <tbody>
          ${body.map((r) => line(r, 'td'))}
        </tbody>
      </table>
      ${note}
    </div>`;
  }
  if (host.role === 'grid')
    return html`<div class="printout" part="print">
      <table>
        <tbody>
          ${rows.map(
            (i) =>
              html`<tr data-print=${i}>
                <td>${handleContent(host, i, false)}</td>
              </tr>`,
          )}
        </tbody>
      </table>
      ${note}
    </div>`;
  return html`<div class="printout" part="print">
    <ol start=${from + 1}>
      ${rows.map((i) => html`<li data-print=${i}>${handleContent(host, i, false)}</li>`)}
    </ol>
    ${note}
  </div>`;
}

/** Handles onBeforePrint callback for WarVirtualScroller. */
export function handleBeforePrint(host: VirtualScrollerHost): void {
  host.printScroll = host.scrollOffset;
  host.printing = true;
  host.send('beforeprint', { mode: host.printMode });
  host.requestUpdate();
}
