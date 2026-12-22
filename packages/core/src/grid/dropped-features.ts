import type { DroppedFeature, DroppedReport } from './dropped-report.js';
import { readZip } from './zip-read.js';

/**
 * GRID-A20-F42: what an import could not read or an export could not write.
 * `scanXlsxDropped` lists the unsupported parts of a workbook (charts, pivot
 * tables, macros, images, notes, conditional formatting...);
 * `droppedFromExportWarnings` maps export warnings; `buildDroppedReport`
 * groups, logs in development builds and can abort with `failOnDrop`.
 */
export {
  buildDroppedReport,
  DroppedFeaturesError,
  type DroppedFeature,
  type DroppedGroup,
  type DroppedReport,
  type DroppedReportOptions,
} from './dropped-report.js';

const partRules: readonly {
  readonly test: RegExp;
  readonly feature: string;
  readonly reason: string;
}[] = [
  { test: /^xl\/charts\/[^/]+\.xml$/u, feature: 'chart', reason: 'Charts are not imported.' },
  { test: /^xl\/pivotTables\/[^/]+\.xml$/u, feature: 'pivot table', reason: 'Pivot tables are not imported; only their cell values are.' },
  { test: /^xl\/vbaProject\.bin$/u, feature: 'macro', reason: 'Macros are never read or run.' },
  { test: /^xl\/media\//u, feature: 'image', reason: 'Images are not imported.' },
  { test: /^xl\/(?:slicers|timelines)\/[^/]+\.xml$/u, feature: 'slicer', reason: 'Slicers and timelines are not imported.' },
  { test: /^xl\/(?:comments\d*|threadedComments\/[^/]+)\.xml$/u, feature: 'cell note', reason: 'Notes and threaded comments are not imported.' },
  { test: /^xl\/embeddings\//u, feature: 'embedded object', reason: 'Embedded objects are not imported.' },
  { test: /^xl\/externalLinks\//u, feature: 'external link', reason: 'Links to other workbooks are not followed.' },
  { test: /^xl\/(?:connections|queryTables\/[^/]+|ctrlProps\/[^/]+|activeX\/[^/]+)\.(?:xml|bin)$/u, feature: 'data connection or control', reason: 'Connections and form controls are not imported.' },
];
const knownPart =
  /^(?:\[Content_Types\]\.xml|_rels\/|docProps\/|customXml\/|xl\/(?:workbook\.xml|styles\.xml|sharedStrings\.xml|calcChain\.xml|theme\/|worksheets\/|_rels\/|printerSettings\/|drawings\/|tables\/|metadata\.xml|persons\/))/u;
const sheetRules: readonly {
  readonly marker: string;
  readonly feature: string;
  readonly reason: string;
}[] = [
  { marker: '<conditionalFormatting', feature: 'conditional formatting', reason: 'Conditional formatting rules are not imported.' },
  { marker: '<dataValidations', feature: 'data validation', reason: 'Data validation rules are not imported; define validators on the columns.' },
  { marker: '<sheetProtection', feature: 'sheet protection', reason: 'Sheet protection is not imported.' },
  { marker: '<extLst', feature: 'extension', reason: 'Spreadsheet extensions (sparklines and others) are not imported.' },
];

/** Lists the parts of an .xlsx that the importer does not carry over. Never executes anything. */
export function scanXlsxDropped(
  input: ArrayBuffer | Uint8Array,
  options: { readonly maxBytes?: number } = {},
): DroppedFeature[] {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  const entries = readZip(bytes, {
    ...(options.maxBytes !== undefined && { maxTotalSize: options.maxBytes }),
  });
  const sheetNames = new Map<string, string>();
  const dropped: DroppedFeature[] = [];
  const decoder = new TextDecoder();
  const workbook = entries.get('xl/workbook.xml');
  const rels = entries.get('xl/_rels/workbook.xml.rels');
  if (workbook && rels) {
    const targets = new Map<string, string>();
    for (const match of decoder
      .decode(rels.read())
      .matchAll(/<Relationship\b[^>]*>/gu)) {
      const id = /\bId="([^"]*)"/u.exec(match[0])?.[1];
      const target = /\bTarget="([^"]*)"/u.exec(match[0])?.[1];
      if (id && target) targets.set(id, target.replace(/^\/?(?:xl\/)?/u, 'xl/'));
    }
    for (const match of decoder
      .decode(workbook.read())
      .matchAll(/<sheet\b[^>]*>/gu)) {
      const name = /\bname="([^"]*)"/u.exec(match[0])?.[1];
      const id = /\br:id="([^"]*)"/u.exec(match[0])?.[1];
      const target = id ? targets.get(id) : undefined;
      if (name && target) sheetNames.set(target, name);
    }
  }
  for (const [name, entry] of entries) {
    if (name.endsWith('/')) continue;
    const rule = partRules.find(({ test }) => test.test(name));
    if (rule) {
      dropped.push({ feature: rule.feature, location: name, reason: rule.reason });
      continue;
    }
    if (/^xl\/worksheets\/[^/]+\.xml$/u.test(name)) {
      const xml = decoder.decode(entry.read());
      const location = sheetNames.get(name) ?? name;
      for (const sheetRule of sheetRules)
        if (xml.includes(sheetRule.marker))
          dropped.push({
            feature: sheetRule.feature,
            location,
            reason: sheetRule.reason,
          });
      continue;
    }
    if (name.startsWith('xl/') && !knownPart.test(name))
      dropped.push({
        feature: 'unknown part',
        location: name,
        reason: 'This part of the file is not understood and was skipped.',
      });
  }
  return dropped;
}

const exportReasons: Readonly<Record<string, [string, string]>> = {
  'sheet-name': ['sheet name', 'The sheet name was shortened or cleaned to fit Excel rules.'],
  'early-date': ['date', 'Dates before 1900 cannot be stored and were written as text.'],
  'truncated-string': ['text', 'Text longer than 32,767 characters was truncated.'],
  'invalid-type': ['value', 'A value of an unsupported type was written as text.'],
  'formula-fallback': ['formula', 'The formula could not be written; the static value was used.'],
  'formula-type': ['formula', 'The formula result type did not fit the column; the static value was used.'],
  'non-finite': ['number', 'NaN and Infinity cannot be stored and were left empty.'],
};

/** Maps export warnings (`{ code, columnId? }`) to dropped features. Unknown codes are kept as-is. */
export function droppedFromExportWarnings(
  warnings: readonly { readonly code: string; readonly columnId?: string }[],
): DroppedFeature[] {
  return warnings.map(({ code, columnId }) => {
    const known = exportReasons[code];
    return {
      feature: known?.[0] ?? code,
      location: columnId ?? 'export',
      reason: known?.[1] ?? `Export warning: ${code}.`,
    };
  });
}

export interface DroppedFeaturesEvent extends DroppedReport {
  readonly source: string;
}
