/** Download and print. */
import { html, nothing, type TemplateResult } from 'lit';
import { css } from 'lit';
import type { WarPdfViewer } from '../war-pdf-viewer.js';

export { handleDownload } from '../output-download.js';
export { handlePrint, handlePrintCancel } from '../output-print.js';
import { handlePrintCancel } from '../output-print.js';

export const styles = css`
  .printing {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 0.375rem 0.5rem;
    border-block-start: 1px solid var(--_border);
    font-size: 0.875rem;
  }
`;

/** Progress of a print job, with Cancel. */
export function render(host: WarPdfViewer): TemplateResult | typeof nothing {
  const job = host.printing;
  if (!job) return nothing;
  return html`<div class="printing" role="status">
    <span
      >${host.getText('pdfViewerPrinting', {
        done: job.done,
        total: job.total,
      })}</span
    >
    <button
      type="button"
      class="action"
      @click=${() => handlePrintCancel(host)}
    >
      ${host.getText('pdfViewerCancel')}
    </button>
  </div>`;
}
