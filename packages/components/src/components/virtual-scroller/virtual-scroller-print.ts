import { html, nothing } from 'lit';
import { VirtualScrollerStatusSpeech } from './virtual-scroller-status-speech.js';
import type { WarVirtualScrollerTemplateResult, WarVirtualScrollerRange } from './virtual-scroller-api-types.js';

/** Direction, motion and print handling. */
export abstract class VirtualScrollerPrint extends VirtualScrollerStatusSpeech {
  protected readonly onDirMutation = (): void => {
    const next = this.resolvedDir;
    if (next === this.lastDir) return;
    const logical = this.scrollOffset;
    this.lastDir = next;
    this.axisKey = '';
    this.send('dirchange', { dir: next });
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.setScroll(this.preservePositionOnDirChange ? logical : 0);
      this.send('scrollcomplete', { cause: 'dir', offset: this.scrollOffset });
    });
  };

  protected readonly onMotion = (): void => {
    this.requestUpdate();
    this.send('motionchange', { reduced: this.reduced() });
  };

  protected readonly onBeforePrint = (): void => {
    this.printScroll = this.scrollOffset;
    this.printing = true;
    this.send('beforeprint', { mode: this.printMode });
    this.requestUpdate();
  };

  protected readonly onAfterPrint = (): void => {
    if (!this.printing) return;
    this.printing = false;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.setScroll(this.printScroll);
      if (this.focusInside && this.focusKey !== undefined)
        void this.focusItem(this.focusKey);
      this.send('afterprint', { offset: this.printScroll });
    });
  };

  /** Draws the printable markup at once, as `beforeprint` does. */
  async renderForPrint(): Promise<boolean> {
    await this.beforePrintHook?.();
    this.onBeforePrint();
    return this.updateComplete;
  }

  /** Ends the printable view and brings the scroll position back. */
  endPrint(): void {
    this.onAfterPrint();
  }

  protected printSpan(): { from: number; to: number; truncated: boolean } {
    const total = this.totalItems;
    const r = this.rangeOf();
    let [from, to] =
      this.printMode === 'visible'
        ? [r.visibleStart, r.visibleEnd]
        : this.printMode === 'custom-range' && this.printRange
          ? this.printRange
          : [0, total];
    from = Math.max(0, Math.min(total, from));
    to = Math.max(from, Math.min(total, to));
    if ((this.printMode as string) === 'all')
      return { from, to, truncated: false };
    const cap = from + Math.max(1, this.printMaxItems);
    return { from, to: Math.min(to, cap), truncated: to > cap };
  }

  protected renderPrint(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.printing) return nothing;
    const { from, to, truncated } = this.printSpan();
    const rows = Array.from({ length: to - from }, (_, k) => from + k);
    const note = truncated
      ? html`<p class="printnote">
          ${this.t('printTruncated', { max: this.printMaxItems, total: this.totalItems })}
        </p>`
      : nothing;
    if (this.layout === 'grid') {
      const cols = Array.from({ length: this.columnCount }, (_, c) => c);
      const head = rows.filter((r) => r < this.headerRows);
      const body = rows.filter((r) => r >= this.headerRows);
      const line = (r: number, tag: 'th' | 'td') =>
        html`<tr>
          ${cols.map((c) => (tag === 'th' ? html`<th scope="col">${this.renderCell?.(r, c) ?? `${r},${c}`}</th>` : html`<td>${this.renderCell?.(r, c) ?? `${r},${c}`}</td>`))}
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
    if (this.role === 'grid')
      return html`<div class="printout" part="print">
        <table>
          <tbody>
            ${rows.map(
              (i) =>
                html`<tr data-print=${i}>
                  <td>${this.content(i, false)}</td>
                </tr>`,
            )}
          </tbody>
        </table>
        ${note}
      </div>`;
    return html`<div class="printout" part="print">
      <ol start=${from + 1}>
        ${rows.map((i) => html`<li data-print=${i}>${this.content(i, false)}</li>`)}
      </ol>
      ${note}
    </div>`;
  }

  protected allShown(): boolean {
    return (
      !this.fetchRange &&
      this.totalItems <= this.renderAllThreshold &&
      (this.virtualization === 'off' ||
        (this.showAll && this.fallbackStrategy === 'render-all'))
    );
  }

  protected shownRange(): WarVirtualScrollerRange {
    const r = this.rangeOf();
    return this.allShown() ? { ...r, start: 0, end: this.totalItems } : r;
  }
}
