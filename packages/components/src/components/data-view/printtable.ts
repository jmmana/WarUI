/**
 * `print({ asTable: true })`: a plain table of every row in scope, printed from
 * its own frame, so the view on the page does not change.
 */
import { createTable } from './exportdata-csv.js';
import type { WarDataViewPrintOptions } from './themeprint.js';

type Host = Parameters<typeof createTable>[0] &
  HTMLElement & { groupBy?: unknown };

const PAGE = `body{font:12px system-ui,sans-serif;margin:0}table{border-collapse:collapse;inline-size:100%}
caption{font-weight:bold;text-align:start;padding-block-end:.5em}th,td{border:1px solid;padding:.25em .5em;text-align:start;overflow-wrap:anywhere}
thead{display:table-header-group}tr{break-inside:avoid}tbody.group+tbody.group.break{break-before:page}`;

/** Rows this many are worth a warning; `war-print-warning` can call the print off. */
const MANY = 10_000;

function createRow(doc: Document, values: unknown[], tag: 'td' | 'th'): HTMLTableRowElement {
  const row = doc.createElement('tr');
  for (const value of values) {
    const cell = row.appendChild(doc.createElement(tag));
    cell.textContent =
      value === null || value === undefined ? '' : typeof value === 'string' ? value : JSON.stringify(value);
    if (tag === 'th') cell.scope = 'col';
  }
  return row;
}

/** Fills `doc` with the titled table; one body for each group, in the order the groups first appear. */
export function createPrintTable(host: Host, doc: Document, options: WarDataViewPrintOptions): HTMLTableElement {
  const data = createTable(host, {
    scope: options.scope ?? 'view',
    columns: options.columns ?? 'visible',
    values: 'formatted',
  });
  const table = doc.createElement('table');
  table.appendChild(doc.createElement('caption')).textContent = options.title ?? (doc.title || 'Data view');
  table.appendChild(doc.createElement('thead')).append(createRow(doc, data.headers, 'th'));
  const by = [host.groupBy].flat()[0] as string | ((item: unknown) => unknown) | undefined;
  const groups = new Map<string, unknown[][]>();
  data.rows.forEach((row, at) => {
    const item = data.items[at] as Record<string, unknown>;
    const value = typeof by === 'function' ? by(item) : by ? item[by] : '';
    const name = typeof value === 'string' ? value : value === undefined ? '' : JSON.stringify(value);
    const group = groups.get(name);
    if (group) group.push(row);
    else groups.set(name, [row]);
  });
  for (const [name, rows] of groups) {
    const body = table.appendChild(doc.createElement('tbody'));
    if (by) {
      body.className = options.pageBreakOnGroup ? 'group break' : 'group';
      const head = body.appendChild(doc.createElement('tr')).appendChild(doc.createElement('th'));
      head.colSpan = data.headers.length;
      head.scope = 'colgroup';
      head.textContent = name || '—';
    }
    body.append(...rows.map((row) => createRow(doc, row, 'td')));
  }
  return table;
}

/** Prints the table and takes the frame away again; the focus goes back where it was. */
export function handlePrintTable(host: Host, options: WarDataViewPrintOptions): void {
  const doc = host.ownerDocument;
  let focused = doc.activeElement as HTMLElement | null;
  while (focused?.shadowRoot?.activeElement) focused = focused.shadowRoot.activeElement as HTMLElement;
  const frame = doc.body.appendChild(doc.createElement('iframe'));
  frame.setAttribute('data-war-print-frame', '');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;inline-size:0;block-size:0;border:0';
  const page = frame.contentDocument!;
  page.title = options.title ?? doc.title;
  page.head.appendChild(page.createElement('style')).textContent =
    `@page{size:${options.orientation === 'landscape' ? 'landscape' : 'portrait'}}${PAGE}`;
  const table = createPrintTable(host, page, options);
  const rowCount = table.querySelectorAll('td:first-child').length;
  const emit = (name: string, detail: unknown, cancelable = false): boolean =>
    host.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable }));
  if (rowCount > MANY && !emit('war-print-warning', { rowCount }, true)) return frame.remove();
  page.body.append(table);
  let isDone = false;
  const finish = (): void => {
    if (isDone) return;
    isDone = true;
    frame.remove();
    focused?.focus();
    emit('war-after-print', { rowCount });
  };
  emit('war-before-print', { rowCount });
  const view = frame.contentWindow!;
  view.addEventListener('afterprint', finish, { once: true });
  try {
    view.focus();
    view.print();
  } catch {
    finish();
  }
}
