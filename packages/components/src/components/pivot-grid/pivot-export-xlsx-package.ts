import { formatEscapedXml } from './pivot-export-cells.js';
import { formatUtf8Bytes } from './pivot-export-names.js';
import { createPlainSheetXml } from './pivot-export-xlsx-sheet.js';

/** An extra sheet of plain rows. */
export interface ExtraSheet {
  name: string;
  rows: readonly (readonly (string | number | null)[])[];
}

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

/** The content types part. */
function createContentTypesXml(names: string[]): string {
  return (
    `${XML_HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
    names
      .map(
        (_n, i) =>
          `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
      )
      .join('') +
    '</Types>'
  );
}

/** The workbook part that lists the sheets. */
function createWorkbookXml(names: string[]): string {
  return (
    `${XML_HEAD}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>` +
    names
      .map(
        (n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`,
      )
      .join('') +
    '</sheets></workbook>'
  );
}

/** The workbook relationships: one per sheet, then the styles. */
function createWorkbookRelsXml(names: string[]): string {
  return (
    `${XML_HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    names
      .map(
        (_n, i) =>
          `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
      )
      .join('') +
    `<Relationship Id="rId${names.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`
  );
}

/** The files of the workbook package, ready to be zipped. */
export function createWorkbookFiles(
  sheetXml: string,
  stylesXml: string,
  sheetName: string | undefined,
  extra: readonly ExtraSheet[],
): { name: string; data: Uint8Array }[] {
  const names = [sheetName ?? 'Pivot', ...extra.map((e) => e.name)].map(
    (n, i) =>
      formatEscapedXml(n.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || `Sheet${i + 1}`),
  );
  return [
    { name: '[Content_Types].xml', data: formatUtf8Bytes(createContentTypesXml(names)) },
    {
      name: '_rels/.rels',
      data: formatUtf8Bytes(
        `${XML_HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      ),
    },
    { name: 'xl/workbook.xml', data: formatUtf8Bytes(createWorkbookXml(names)) },
    { name: 'xl/_rels/workbook.xml.rels', data: formatUtf8Bytes(createWorkbookRelsXml(names)) },
    { name: 'xl/styles.xml', data: formatUtf8Bytes(stylesXml) },
    { name: 'xl/worksheets/sheet1.xml', data: formatUtf8Bytes(sheetXml) },
    ...extra.map((e, i) => ({
      name: `xl/worksheets/sheet${i + 2}.xml`,
      data: formatUtf8Bytes(createPlainSheetXml(e.rows)),
    })),
  ];
}
