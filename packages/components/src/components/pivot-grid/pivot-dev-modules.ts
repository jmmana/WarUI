export interface WarPivotGridModuleInfo {
  id: string;
  exports: readonly string[];
  optional: boolean;
}


/** Feature modules that can be left out of a bundle. */
export const pivotModules: readonly WarPivotGridModuleInfo[] = [
  { id: 'export-xlsx', exports: ['buildXlsx'], optional: true },
  { id: 'export-pdf', exports: ['buildPdf'], optional: true },
  {
    id: 'i18n',
    exports: ['registerLocalePack', 'WarPivotGridTexts'],
    optional: true,
  },
  { id: 'theme', exports: ['defineTheme', 'exportDtcg'], optional: true },
  {
    id: 'dev',
    exports: ['validatePivotConfig', 'convertLegacyConfig'],
    optional: true,
  },
  { id: 'engine', exports: ['PivotEngine'], optional: false },
];


/** Bundle report for the modules a project imports, given byte sizes per module. */
export function getBundleInspection(
  imported: readonly string[],
  sizes: Record<string, number>,
): { included: string[]; excluded: string[]; bytes: number } {
  const included = pivotModules
    .filter((m) => !m.optional || imported.includes(m.id))
    .map((m) => m.id);
  const excluded = pivotModules
    .filter((m) => !included.includes(m.id))
    .map((m) => m.id);
  return {
    included,
    excluded,
    bytes: included.reduce((n, id) => n + (sizes[id] ?? 0), 0),
  };
}
