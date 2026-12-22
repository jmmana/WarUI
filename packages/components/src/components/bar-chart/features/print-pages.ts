/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import { getExportRows } from '../bar-chart-feature-load.js';
import type { BarChartHost } from '../bar-chart-host.js';
import { getDirection } from '../bar-chart-series-style.js';
import { autoRows, pageCaption, pageRanges } from '../bar-chart-print.js';

type Host = Record<string, any>;

/** Creates an off-screen chart page holding one slice of the rows. */
function createPrintPage(
  host: Host,
  rows: { datum: unknown }[],
  range: [number, number],
  index: number,
): HTMLElement & { updateComplete: Promise<unknown>; toSVG(): string } {
  const options = host.print ?? {};
  const [low, high] = host.domainNow;
  const data = Array.isArray(host.driller.data) ? host.driller.data : [];
  const [from, to] = range;
  const page = document.createElement('war-bar-chart');
  for (const key of (host.constructor as any).elementProperties.keys()) {
    const value = (host as Record<string, unknown>)[String(key)];
    if (value !== undefined)
      (page as unknown as Record<string, unknown>)[String(key)] = value;
  }
  Object.assign(page, {
    data:
      data.length === rows.length
        ? data.slice(from, to)
        : rows.slice(from, to).map((r) => r.datum),
    zoom: undefined,
    viewport: undefined,
    toolbar: undefined,
    animation: false,
    print: undefined,
    drilldown: undefined,
    aggregation: undefined,
    valueAxis: {
      ...(host.valueAxis ?? {}),
      min: low,
      max: high,
      nice: false,
      ...(options.repeatAxes === false && index > 0 ? { hidden: true } : {}),
    },
    legend: options.repeatLegend === false && index > 0 ? false : host.legend,
  });
  page.style.cssText = 'position:fixed;left:-99999px;top:0';
  return page;
}

/** Computes how many rows fit on each printed page. */
function computeRowsPerPage(host: Host, rowCount: number): number {
  const options = (host.print ?? {}) as {
    paginate?: boolean;
    rowsPerPage?: number | 'auto';
  };
  if (!options.paginate) return Math.max(1, rowCount);
  return options.rowsPerPage === undefined || options.rowsPerPage === 'auto'
    ? autoRows(720, getDirection(host as BarChartHost) === 'horizontal' ? 24 : 12)
    : options.rowsPerPage;
}

/** Gets the print pages. */
export async function getPrintPages(
  host: Host,
): Promise<{ svg: string; caption: string }[]> {
  const options = host.print ?? {};
  const rows = getExportRows(host as BarChartHost);
  const ranges = pageRanges(rows.length, computeRowsPerPage(host, rows.length));
  const pages: { svg: string; caption: string }[] = [];
  for (const [i, range] of ranges.entries()) {
    const page = createPrintPage(host, rows, range, i);
    document.body.append(page);
    await page.updateComplete;
    pages.push({
      svg: page.toSVG(),
      caption: pageCaption(options.pageCaption, i + 1, ranges.length),
    });
    page.remove();
  }
  return pages;
}
