/** Keeps the XLSX writer out of the export code until a workbook is asked for. */
import { exporters } from './exportdata-csv.js';

type Export<H, O, T> = (host: H, options?: O) => T;

/** Runs an export now; a first workbook runs once its writer arrives and answers nothing. */
export function handleWorkbookExport<H, O extends { format?: string }, T>(run: Export<H, O, T>): Export<H, O, T | undefined> {
  return (host, options) => {
    if (options?.format !== 'xlsx' || exporters.has('xlsx')) return run(host, options);
    void import('./exportxlsx.js').then(
      () => run(host, options),
      () => console.warn('war-data-view: the XLSX writer failed to load'),
    );
    return undefined;
  };
}

/** The same for an export that answers later: a workbook answers with its result. */
export function handleWorkbookExportAnswer<H, O extends { format?: string }, T>(run: Export<H, O, Promise<T>>): Export<H, O, Promise<T>> {
  return async (host, options) => {
    if (options?.format === 'xlsx' && !exporters.has('xlsx')) await import('./exportxlsx.js');
    return run(host, options);
  };
}
