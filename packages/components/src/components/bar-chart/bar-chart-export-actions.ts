// Print, share and download actions of the export; loaded on the first one.
import { createDownload, openSvgPrint } from './bar-chart-export-save.js';
import type { BarChartHost } from './bar-chart-host.js';
import { openPrintDocument, openPrintPages } from './bar-chart-print-window.js';

/** Offers the chart image to the system share sheet, or downloads it. */
async function applyExportShare(
  chart: BarChartHost,
  name: string,
): Promise<void> {
  const file = new File([await chart.toBlob('png')], name, {
    type: 'image/png',
  });
  if (navigator.canShare?.({ files: [file] }))
    await navigator.share({ files: [file], title: chart.label });
  else createDownload(file, file.name);
}

/** Prints, shares or downloads the chart. */
export async function applyExportFormat(
  chart: BarChartHost,
  format: 'png' | 'svg' | 'csv' | 'json' | 'pdf' | 'print' | 'share',
  name: (extension: string) => string,
): Promise<void> {
  if (format === 'print' && chart.print?.paginate)
    openPrintPages(await chart.getPrintPages(), chart.label);
  else if (format === 'print' && chart.print)
    openPrintDocument(chart.printMarkup());
  else if (format === 'print') openSvgPrint(chart.toSVG(), chart.label);
  else if (format === 'share') await applyExportShare(chart, name('png'));
  else createDownload(await chart.toBlob(format), name(format));
}
