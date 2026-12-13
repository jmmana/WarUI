import { installStyle } from './themelayers.js';
import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

interface PrintHost extends HTMLElement {
  theme?: WarDataViewTheme;
  readonly shadowRoot: ShadowRoot | null;
}

/** Print rules: tokens, no sticky or shadows, rows never split across pages. */
export const PRINT_CSS = `
@media print{
  :host{color-scheme:light;--war-dv-bg:var(--war-dv-print-bg,#ffffff);--war-dv-fg:var(--war-dv-print-fg,#000000);color:var(--war-dv-print-fg,#000000);background:var(--war-dv-print-bg,#ffffff)}
  [data-war-row],[role='row']{break-inside:avoid;page-break-inside:avoid;box-shadow:none}
  [part~='header'],[role='columnheader']{display:table-header-group;position:static}
  [part~='toolbar'],[part~='pager'],[part~='bulk-bar'],button{display:none}
  [data-war-print-hidden]{display:none}
  [part='print-notice']{display:block;font-style:italic}
}
[part='print-notice']{display:none}
`;

/** Prepares the print view: row limit, truncation notice. Returns a restore function. */
export function preparePrint(host: PrintHost): () => void {
  installStyle(host, 'data-war-print', 'states', PRINT_CSS);
  const root = host.shadowRoot;
  const limit = host.theme?.printRowLimit;
  const hidden: Element[] = [];
  let notice: HTMLElement | undefined;
  if (root && limit !== undefined) {
    const rows = [...root.querySelectorAll('[data-war-row]')];
    for (const row of rows.slice(limit)) {
      row.setAttribute('data-war-print-hidden', '');
      hidden.push(row);
    }
    if (hidden.length) {
      notice = document.createElement('div');
      notice.setAttribute('part', 'print-notice');
      notice.textContent = `Showing ${limit} of ${rows.length} rows`;
      rows[rows.length - 1]?.after(notice);
    }
  }
  host.setAttribute('data-war-printing', '');
  return () => {
    for (const row of hidden) row.removeAttribute('data-war-print-hidden');
    notice?.remove();
    host.removeAttribute('data-war-printing');
  };
}

/** Prints the view, firing war-before-print and war-after-print around the dialog. */
export function printView(host: PrintHost): void {
  const restore = preparePrint(host);
  host.dispatchEvent(
    new CustomEvent('war-before-print', { bubbles: true, composed: true }),
  );
  const finish = (): void => {
    restore();
    host.dispatchEvent(
      new CustomEvent('war-after-print', { bubbles: true, composed: true }),
    );
  };
  const view = host.ownerDocument.defaultView;
  view?.addEventListener('afterprint', finish, { once: true });
  try {
    view?.print();
  } catch {
    finish();
  }
}

registerDataViewFeatures({ printView, preparePrint });
