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
