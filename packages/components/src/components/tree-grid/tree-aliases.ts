/**
 * Top-level aliases (A10): every export, import, print and persistence option
 * can be set either inside its options object (`exportOptions.fileName`) or as
 * a flat property of the grid (`exportFileName`). Precedence, lowest first:
 * the options object, the flat property, the argument of the call. The
 * callback properties are shortcuts for the matching events.
 */
import type { PropertyDeclarations } from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';

export const EXPORT_ALIASES = {
  exportChunkSize: 'chunkSize',
  exportCsvOptions: 'csv',
  exportFileName: 'fileName',
  exportScope: 'scope',
  exportValueMode: 'valueMode',
} as const;

export const IMPORT_ALIASES = {
  importChildrenKey: 'childrenKey',
  importColumnMap: 'columnMap',
  importDateFormats: 'dateFormats',
  importDelimiter: 'delimiter',
  importFieldMap: 'fieldMap',
  importHasHeader: 'hasHeader',
  importHierarchyMode: 'hierarchyMode',
  importIdField: 'idField',
  importLocale: 'locale',
  importMode: 'mode',
  importParentIdField: 'parentIdField',
  importShape: 'shape',
  importValidation: 'validation',
} as const;

export const PRINT_ALIASES = {
  printClass: 'className',
  printExpandAll: 'expandAll',
  printFitToWidth: 'fitToWidth',
  printFontScale: 'fontScale',
  printFooterTemplate: 'footerTemplate',
  printHeaderTemplate: 'headerTemplate',
  printHideColumns: 'hideColumns',
  printOrientation: 'orientation',
  printPaperSize: 'paperSize',
  printScope: 'scope',
  printTitle: 'title',
} as const;

/** Event name -> callback property. */
export const CALLBACK_ALIASES = {
  'export-progress': 'onExportProgress',
  'export-complete': 'onExportComplete',
  'export-error': 'onExportError',
  'import-complete': 'onImportComplete',
  'before-print': 'onBeforePrint',
  'after-print': 'onAfterPrint',
  'value-sanitized': 'onValueSanitized',
} as const;

type Values<T> = T[keyof T];

export interface TreeAliasProps {
  exportChunkSize?: number;
  exportCsvOptions?: unknown;
  exportFileName?: string;
  exportScope?: string;
  exportValueMode?: string;
  importChildrenKey?: string;
  importColumnMap?: unknown;
  importDateFormats?: unknown;
  importDelimiter?: string;
  importFieldMap?: unknown;
  importHasHeader?: boolean;
  importHierarchyMode?: string;
  importIdField?: string;
  importLocale?: string;
  importMode?: string;
  importParentIdField?: string;
  importShape?: string;
  importValidation?: unknown;
  printClass?: string;
  printExpandAll?: boolean;
  printFitToWidth?: boolean;
  printFontScale?: number;
  printFooterTemplate?: unknown;
  printHeaderTemplate?: unknown;
  printHideColumns?: unknown;
  printOrientation?: string;
  printPaperSize?: string;
  printScope?: string;
  printTitle?: string;
  /** Persisted state parts; merged into persistState. */
  stateParts?: readonly string[];
  onExportProgress?: (detail: unknown) => void;
  onExportComplete?: (detail: unknown) => void;
  onExportError?: (detail: unknown) => void;
  onImportComplete?: (detail: unknown) => void;
  onBeforePrint?: (detail: unknown) => void;
  onAfterPrint?: (detail: unknown) => void;
  onValueSanitized?: (detail: unknown) => void;
}

/** The flat properties that are set on a grid, renamed to their option keys. */
export function treeAliasPick(
  grid: object,
  map: Readonly<Record<string, string>>,
): Record<string, unknown> {
  const bag = grid as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [flat, key] of Object.entries(map))
    if (bag[flat] !== undefined) out[key] = bag[flat];
  return out;
}

export class TreeAliases {
  static properties: PropertyDeclarations = Object.fromEntries(
    [
      ...Object.keys(EXPORT_ALIASES),
      ...Object.keys(IMPORT_ALIASES),
      ...Object.keys(PRINT_ALIASES),
      'stateParts',
      ...Object.values(CALLBACK_ALIASES),
    ].map((k) => [k, { attribute: false }]),
  );

  constructor(private readonly grid: WarTreeGrid) {
    for (const [event, callback] of Object.entries(CALLBACK_ALIASES))
      grid.addEventListener(`war-${event}`, (e) => {
        const fn = (grid as unknown as Record<string, unknown>)[callback];
        if (typeof fn === 'function')
          (fn as (d: unknown) => void)((e as CustomEvent).detail);
      });
  }
}

export type TreeAliasName =
  | keyof typeof EXPORT_ALIASES
  | keyof typeof IMPORT_ALIASES
  | keyof typeof PRINT_ALIASES
  | Values<typeof CALLBACK_ALIASES>;
