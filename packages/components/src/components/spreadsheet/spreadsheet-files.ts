/** Import and export, with the code that loads on first use. */
import { readWorkbook } from '@warlockcode/warui-core/spreadsheet/workbook';
import { loadFeature } from '../../base/features.js';
import type * as files from './features/files.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

async function loadFiles(ui: SpreadsheetUi): Promise<typeof files | undefined> {
  const module = await loadFeature<typeof files>(ui.host, 'files');
  if (!module) ui.say(ui.text('loadError'));
  return module;
}

/** Replaces the workbook with the content of a file; one step of history. */
export async function loadFile(
  ui: SpreadsheetUi,
  file: File,
): Promise<boolean> {
  if (ui.host.readonly) return false;
  const module = await loadFiles(ui);
  if (!module) return false;
  try {
    const value = await module.parseFile(ui.session, file, {
      maxBytes: ui.host.maxFileBytes,
      maxCells: ui.host.maxFileCells,
    });
    const next = readWorkbook(value);
    return ui.session.commit(
      [{ type: 'sheets', sheets: next.sheets }],
      'import',
    );
  } catch (error) {
    const large = /too[- ](large|many)/.test(String(error));
    ui.say(ui.text(large ? 'fileTooLarge' : 'fileError'));
    return false;
  }
}

/** Creates the file of the workbook in the asked format. */
export async function createExport(
  ui: SpreadsheetUi,
  kind: 'csv' | 'xlsx',
): Promise<Blob | undefined> {
  const module = await loadFiles(ui);
  return kind === 'csv'
    ? module?.createCsvBlob(ui.session)
    : module?.createXlsxBlob(ui.session);
}

/** Hands the exported file to the browser as a download. */
export async function handleDownload(
  ui: SpreadsheetUi,
  kind: 'csv' | 'xlsx',
): Promise<void> {
  const blob = await createExport(ui, kind);
  if (!blob) return;
  const document = ui.host.ownerDocument;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${ui.host.fileName || ui.session.sheet.name}.${kind}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url));
}
