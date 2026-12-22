/** What a workbook file holds that the spreadsheet cannot keep. */

export type WarXlsxFeature =
  | 'alignment'
  | 'arrayFormulas'
  | 'border'
  | 'charts'
  | 'columnStyle'
  | 'conditionalFormat'
  | 'definedNames'
  | 'externalLinks'
  | 'fill'
  | 'filter'
  | 'fontStyle'
  | 'hiddenSheet'
  | 'hyperlinks'
  | 'images'
  | 'macros'
  | 'numberFormat'
  | 'outline'
  | 'pivotTables'
  | 'printSettings'
  | 'richText'
  | 'sheetColor'
  | 'splitPane'
  | 'tables'
  | 'threadedComments'
  | 'validation';

export interface WarXlsxUnsupported {
  readonly feature: WarXlsxFeature;
  /** The sheet that holds it; absent when it belongs to the whole file. */
  readonly sheet?: string;
}

export interface UnsupportedReport {
  add(feature: WarXlsxFeature, sheet?: string): void;
  list(): WarXlsxUnsupported[];
}

/** Creates a report that lists each feature once per sheet. */
export function createReport(): UnsupportedReport {
  const found = new Map<string, WarXlsxUnsupported>();
  return {
    add(feature, sheet) {
      found.set(`${feature}\n${sheet ?? ''}`, {
        feature,
        ...(sheet !== undefined && { sheet }),
      });
    },
    list: () => [...found.values()],
  };
}
