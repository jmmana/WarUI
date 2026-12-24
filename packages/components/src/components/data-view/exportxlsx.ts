import { registerExporter, type ExportTable } from './exportdata.js';
import type { WarDataViewExporter } from './exportdata-csv.js';
import { handleSteps, slicedExporters, type WarDataViewSteps } from './exportsteps.js';
import { createBase64Steps, createZipSteps } from './exportzip.js';
import { formatSheet, formatStyles, getSheetName, getXmlText } from './exportxlsx-sheet.js';
import { createOutlineSteps } from './exportxlsx-outline.js';

/** Data rows below the header in one sheet. */
const MAX_ROWS = 1_048_575;

export interface WarDataViewXlsxOptions {
  sheetName?: string;
  freezeHeader?: boolean;
  autoWidth?: boolean;
  escapeFormulas?: boolean;
  outlineGroups?: boolean;
}

export { zipStored } from './exportzip.js';

/** Builds the worksheet and package for a table. */
function* createXlsxSteps(table: ExportTable, warnings: string[]): WarDataViewSteps<Uint8Array> {
  const options = table.options.xlsxOptions ?? {};
  const { formats, sheet } = yield* computeFormats(table, warnings);
  const styles = formatStyles(formats);
  const name = getXmlText(getSheetName(options.sheetName));
  return yield* createZipSteps({
    '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${name}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': styles,
    'xl/worksheets/sheet1.xml': sheet,
  });
}

/** The workbook at once. */
export function createXlsx(table: ExportTable, warnings: string[] = []): Uint8Array {
  return handleSteps(createXlsxSteps(table, warnings));
}

export const buildXlsx = createXlsx;

/** The workbook as an exporter answers it: bytes, and the same as base64 text. */
function* createWorkbookSteps(table: ExportTable): WarDataViewSteps<ReturnType<WarDataViewExporter>> {
  const warnings: string[] = [];
  const bytes = yield* createXlsxSteps(table, warnings);
  return {
    content: yield* createBase64Steps(bytes),
    bytes,
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extension: 'xlsx',
    warnings,
  };
}

const handleWorkbookWrite: WarDataViewExporter = (table) => handleSteps(createWorkbookSteps(table));
registerExporter('xlsx', handleWorkbookWrite);
slicedExporters.set(handleWorkbookWrite, createWorkbookSteps);

/** Computes formats for createXlsx. */
function* computeFormats(table: ExportTable, warnings: string[]) {
  const options = table.options.xlsxOptions ?? {};
  const formats = [
    ...new Set(table.columns.map((c) => c.excelFormat).filter(Boolean)),
  ] as string[];
  yield;
  const rows = yield* createOutlineSteps(table, options.outlineGroups ? table.groupBy : undefined);
  yield;
  if (rows.length > MAX_ROWS) {
    warnings.push(`a sheet holds ${MAX_ROWS} rows; ${rows.length - MAX_ROWS} rows were left out`);
    rows.length = MAX_ROWS;
  }
  const sheet = yield* formatSheet(table, rows, formats, warnings);
  return { formats, sheet };
}
