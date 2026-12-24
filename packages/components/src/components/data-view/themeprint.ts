import { themes } from '@warlockcode/warui-themes';
import { installStyle } from './themelayers.js';
import { registerDataViewFeatures } from './features.js';
import { handlePrintTable } from './printtable.js';
import type { WarDataViewTheme } from './themetokens.js';

export interface WarDataViewPrintOptions {
  scope?: 'view' | 'selection';
  title?: string;
  pageBreakOnGroup?: boolean;
  orientation?: 'portrait' | 'landscape';
  /** Field names to print; others are hidden. */
  columns?: string[];
  /** Prints a plain table of every row in scope from its own frame; the view is not touched. */
  asTable?: boolean;
}

interface PrintHost extends HTMLElement {
  selectedKeys?: (string | number)[];
  theme?: WarDataViewTheme;
  readonly shadowRoot: ShadowRoot | null;
}

/** Print rules: tokens, no sticky or shadows, rows never split across pages. */
const paper = themes.light.surface;
const ink = themes.light['on-surface'];

export const PRINT_CSS = `
@media print{
  :host{color-scheme:light;--war-dv-bg:var(--war-dv-print-bg,${paper});--war-dv-fg:var(--war-dv-print-fg,${ink});color:var(--war-dv-print-fg,${ink});background:var(--war-dv-print-bg,${paper})}
  [data-war-row],[role='row']{break-inside:avoid;page-break-inside:avoid;box-shadow:none}
  [part~='header'],[role='columnheader']{display:table-header-group;position:static}
  [part~='toolbar'],[part~='pager'],[part~='bulk-bar'],button{display:none}
  [data-war-print-hidden]{display:none}
  [part='print-notice']{display:block;font-style:italic}
  :host([data-war-print-group-breaks]) [part~='group']{break-before:page}
}
[part='print-notice']{display:none}
`;

/** Hides rows beyond the print limit and adds a truncation notice. */
function limitPrintRows(root: ShadowRoot, limit: number, hidden: Element[]): HTMLElement | undefined {
  const rows = [...root.querySelectorAll('[data-war-row]')];
  for (const row of rows.slice(limit)) {
    row.setAttribute('data-war-print-hidden', '');
    hidden.push(row);
  }
  if (!hidden.length) return undefined;
  const notice = document.createElement('div');
  notice.setAttribute('part', 'print-notice');
  notice.textContent = `Showing ${limit} of ${rows.length} rows`;
  rows[rows.length - 1]?.after(notice);
  return notice;
}

/** Hides unselected rows and unwanted columns for the print scope. */
function hidePrintScope(host: PrintHost, root: ShadowRoot, options: WarDataViewPrintOptions, extra: Element[]): void {
  if (options.scope === 'selection') {
    const keep = new Set((host.selectedKeys ?? []).map(String));
    for (const row of root.querySelectorAll('[data-war-row][data-key]'))
      if (!keep.has(row.getAttribute('data-key') ?? '')) {
        row.setAttribute('data-war-print-hidden', '');
        extra.push(row);
      }
  }
  if (options.columns) {
    const wanted = options.columns;
    for (const cell of root.querySelectorAll('[role="gridcell"][data-field]'))
      if (!wanted.includes(cell.getAttribute('data-field') ?? '')) {
        cell.setAttribute('data-war-print-hidden', '');
        extra.push(cell);
      }
  }
}

/** Prepares the print view: row limit, truncation notice. Returns a restore function. */
export function preparePrint(
  host: PrintHost,
  options: WarDataViewPrintOptions = {},
): () => void {
  installStyle(host, 'data-war-print', 'states', PRINT_CSS);
  const root = host.shadowRoot;
  const limit = host.theme?.printRowLimit;
  const hidden: Element[] = [];
  let notice: HTMLElement | undefined;
  if (root && limit !== undefined) notice = limitPrintRows(root, limit, hidden);
  const extra: Element[] = [];
  if (root) hidePrintScope(host, root, options, extra);
  const document_ = host.ownerDocument;
  const page = document_.createElement('style');
  page.setAttribute('data-war-print-page', '');
  page.textContent = `@page{size:${options.orientation ?? 'portrait'}}`;
  document_.head.append(page);
  const previousTitle = document_.title;
  if (options.title) document_.title = options.title;
  host.toggleAttribute(
    'data-war-print-group-breaks',
    !!options.pageBreakOnGroup,
  );
  host.setAttribute('data-war-printing', '');
  return () => {
    for (const element of extra)
      element.removeAttribute('data-war-print-hidden');
    page.remove();
    document_.title = previousTitle;
    host.removeAttribute('data-war-print-group-breaks');
    for (const row of hidden) row.removeAttribute('data-war-print-hidden');
    notice?.remove();
    host.removeAttribute('data-war-printing');
  };
}

/** Prints the view, firing war-before-print and war-after-print around the dialog. */
export function handlePrint(
  host: PrintHost,
  options: WarDataViewPrintOptions = {},
): void {
  if (options.asTable) return handlePrintTable(host as never, options);
  const restore = preparePrint(host, options);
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

/** The name 2.0.0 exported. */
export const printView = handlePrint;

registerDataViewFeatures({ printView: handlePrint, preparePrint });
