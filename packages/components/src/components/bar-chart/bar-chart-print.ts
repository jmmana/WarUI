/** Print pagination of `war-bar-chart`: rows per page, captions and the page frames. */

/** Paging of a printout. */
export interface WarBarChartPrint {
  /** Splits the categories over pages; every page keeps the same value scale. */
  paginate?: boolean;
  /** Categories per page, or `auto` to fit a page. */
  rowsPerPage?: number | 'auto';
  /** Each page draws its own value axis. Default true. */
  repeatAxes?: boolean;
  /** Each page draws the legend. Default true. */
  repeatLegend?: boolean;
  /** Caption of a page; `{n}` is the page and `{total}` the page count. */
  pageCaption?: string;
  /** `@page` size hint of the print document. Default `auto`. */
  orientation?: 'auto' | 'portrait' | 'landscape';
  /** `width` fills the page width, `page` fits one whole page, `none` keeps the size. */
  fit?: 'width' | 'page' | 'none';
  includeTitle?: boolean;
  includeLegend?: boolean;
  /** Adds the data as a semantic table after the chart. */
  includeDataTable?: boolean;
  /** `avoid` keeps the chart on one page; `before-table` starts the table on a new page. */
  pageBreak?: 'auto' | 'avoid' | 'before-table';
}

const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** The isolated print document: `@page` rule, fitted chart and the optional data table. */
export function printHtml(
  options: WarBarChartPrint,
  svg: string,
  title: string,
  table?: { head: string[]; rows: string[][] },
  legend?: { label: string; color: string }[],
): string {
  const size =
    options.orientation && options.orientation !== 'auto'
      ? `@page{size:${options.orientation}}`
      : '';
  const fit = options.fit ?? 'width';
  const fitting =
    fit === 'page'
      ? 'svg{max-width:100%;max-height:90vh;width:auto;height:auto}'
      : fit === 'width'
        ? 'svg{max-width:100%;height:auto}'
        : '';
  const swatches = (legend ?? [])
    .map((item, i) => `.s${i}{background:${item.color}}`)
    .join('');
  const avoid =
    options.pageBreak === 'avoid' || options.pageBreak === undefined;
  const css = `${size}${fitting}.chart{${avoid ? 'break-inside:avoid;' : ''}}table{border-collapse:collapse;width:100%;${options.pageBreak === 'before-table' ? 'break-before:page;' : ''}}thead{display:table-header-group}tr{break-inside:avoid}th,td{border:1px solid color-mix(in srgb,currentColor 50%,transparent);padding:2px 6px;text-align:start}.legend{list-style:none;display:flex;gap:12px;padding:0}.sw{display:inline-block;width:10px;height:10px}${swatches}`;
  const key = legend
    ? `<ul class="legend">${legend.map((item, i) => `<li><span class="sw s${i}"></span> ${escapeHtml(item.label)}</li>`).join('')}</ul>`
    : '';
  const body = table
    ? `<table><caption>${escapeHtml(title)}</caption><thead><tr>${table.head.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${table.rows
        .map(
          (row) =>
            `<tr><th scope="row">${escapeHtml(row[0] ?? '')}</th>${row
              .slice(1)
              .map((cell) => `<td>${escapeHtml(cell)}</td>`)
              .join('')}</tr>`,
        )
        .join('')}</tbody></table>`
    : '';
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${css}</style></head><body>${options.includeTitle === false ? '' : `<h1>${escapeHtml(title)}</h1>`}<div class="chart">${svg}</div>${key}${body}</body></html>`;
}

/** Prints an HTML document from a hidden frame. */
export function printDocument(html: string): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  document.body.append(frame);
  const page = frame.contentDocument!;
  page.open();
  page.write(html);
  page.close();
  frame.contentWindow?.print();
  setTimeout(() => frame.remove(), 1000);
}

/** Categories that fit a page of `pageHeight` pixels at `band` pixels per category. */
export function autoRows(pageHeight = 720, band = 24): number {
  return Math.max(1, Math.floor(pageHeight / band));
}

/** Splits `count` rows into consecutive pages; every row lands on exactly one page. */
export function pageRanges(count: number, perPage: number): [number, number][] {
  const size = Math.max(1, Math.floor(perPage));
  const ranges: [number, number][] = [];
  for (let start = 0; start < count; start += size)
    ranges.push([start, Math.min(count, start + size)]);
  return ranges.length ? ranges : [[0, 0]];
}

/** Fills `{n}` and `{total}` in a caption template. */
export function pageCaption(
  template: string | undefined,
  n: number,
  total: number,
): string {
  return (template ?? 'Page {n} of {total}')
    .replaceAll('{n}', String(n))
    .replaceAll('{total}', String(total));
}

/** Prints page frames from a hidden frame; each page breaks after itself and never inside. */
export function printPages(
  pages: { svg: string; caption: string }[],
  title: string,
): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  document.body.append(frame);
  const page = frame.contentDocument!;
  page.title = title;
  const sheet = page.createElement('style');
  sheet.textContent =
    '.page{break-inside:avoid;break-after:page}.page:last-child{break-after:auto}.page svg{max-width:100%;height:auto}';
  page.head.append(sheet);
  for (const item of pages) {
    const holder = page.createElement('section');
    holder.className = 'page';
    holder.append(
      page.importNode(
        new DOMParser().parseFromString(item.svg, 'image/svg+xml')
          .documentElement,
        true,
      ),
    );
    const caption = page.createElement('p');
    caption.textContent = item.caption;
    holder.append(caption);
    page.body.append(holder);
  }
  frame.contentWindow?.print();
  setTimeout(() => frame.remove(), 1000);
}
