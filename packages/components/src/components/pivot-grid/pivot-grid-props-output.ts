import type { WarPivotGridA11yOptions } from './pivot-layout-ui.js';
import type { WarPivotGridI18nOptions } from './pivot-i18n.js';
import type { WarPivotGridDensity, WarPivotGridStylingOptions } from './pivot-theme.js';
import type { WarPivotGridExportOptions } from './pivot-grid-render-types.js';
import type { WarPivotGridStateOptions, WarPivotGridPrintOptions, WarPivotGridExportMenuItem, WarPivotGridChartTypeOptions } from './pivot-grid-state-types.js';
import type { WarPivotGridCsvOptions, WarPivotGridXlsxOptions, WarPivotGridJsonOptions, WarPivotGridPdfOptions } from './pivot-export.js';
import type { WarPivotGridChartDataOptions } from './pivot-chart.js';
import type { WarPivotGridNumberFormat, WarPivotGridEmptyDisplay, WarPivotGridFormatOverride } from './pivot-format.js';
import { PivotGridDisplayProps } from './pivot-grid-props-display.js';
import type { PropertyDeclarations } from 'lit';

/** Holds the export, theme, chart and formatting properties of the pivot grid. */
export class PivotGridOutputProps extends PivotGridDisplayProps {
  static override properties: PropertyDeclarations = {

    labelledBy: { attribute: 'labelled-by' },
    computeMode: { attribute: 'compute-mode' },
    exportOptions: { attribute: false },
    exportTitle: { attribute: 'export-title' },
    stateOptions: { attribute: false },
    a11y: { attribute: false },
    i18n: { attribute: false },
    deterministic: { type: Boolean },
    theme: { reflect: true },
    density: { reflect: true },
    styling: { attribute: false },
    csvOptions: { attribute: false },
    xlsxOptions: { attribute: false },
    jsonOptions: { attribute: false },
    pdfOptions: { attribute: false },
    printOptions: { attribute: false },
    exportMenuItems: { attribute: false },
    showExportMenu: { attribute: 'show-export-menu', type: Boolean },
    exportMenuPosition: { attribute: 'export-menu-position' },
    enableCsvExport: { attribute: 'enable-csv-export', type: Boolean },
    enableXlsxExport: { attribute: 'enable-xlsx-export', type: Boolean },
    chartDataOptions: { attribute: false },
    chartTypeOptions: { attribute: false },
    showChartTypePicker: { attribute: 'show-chart-type-picker', type: Boolean },
    defaultFormat: { attribute: false },
    emptyCellDisplay: { attribute: false },
    formatOverrides: { attribute: false },
    totalCellClass: { attribute: 'total-cell-class' },
    grandTotalCellClass: { attribute: 'grand-total-cell-class' },
    errorCellText: { attribute: 'error-cell-text' },
    numericMode: { attribute: 'numeric-mode' },
    decimalScale: { attribute: 'decimal-scale', type: Number },
  };


  declare a11y: WarPivotGridA11yOptions | undefined;


  /** Internationalisation options: packs, formats, calendars, collation, bidi, export. */
  declare i18n: WarPivotGridI18nOptions | undefined;


  /** Deterministic mode: snapshots omit timings and use a stable order. */
  declare deterministic: boolean | undefined;


  /** Theme name: light, dark, high-contrast, auto or a defined custom theme. */
  declare theme: string | undefined;


  declare density: WarPivotGridDensity | undefined;


  /** Styling hooks: zebra, classes, levelClasses, measureClasses, unstyled, motion. */
  declare styling: WarPivotGridStylingOptions | undefined;


  declare labelledBy: string | undefined;


  declare computeMode: 'main' | 'worker' | 'auto' | undefined;


  declare exportOptions: WarPivotGridExportOptions | undefined;


  declare exportTitle: string | undefined;


  declare stateOptions: WarPivotGridStateOptions | undefined;


  declare csvOptions: WarPivotGridCsvOptions | undefined;


  declare xlsxOptions: WarPivotGridXlsxOptions | undefined;


  declare jsonOptions: WarPivotGridJsonOptions | undefined;


  declare pdfOptions: WarPivotGridPdfOptions | undefined;


  declare printOptions: WarPivotGridPrintOptions | undefined;


  declare exportMenuItems: WarPivotGridExportMenuItem[] | undefined;


  declare showExportMenu: boolean | undefined;


  declare exportMenuPosition: 'start' | 'end' | undefined;


  declare enableCsvExport: boolean | undefined;


  declare enableXlsxExport: boolean | undefined;


  declare chartDataOptions: WarPivotGridChartDataOptions | undefined;


  declare chartTypeOptions: WarPivotGridChartTypeOptions | undefined;


  declare showChartTypePicker: boolean | undefined;


  declare defaultFormat: WarPivotGridNumberFormat | undefined;


  declare emptyCellDisplay: WarPivotGridEmptyDisplay | undefined;


  declare formatOverrides: readonly WarPivotGridFormatOverride[];


  declare totalCellClass: string | undefined;


  declare grandTotalCellClass: string | undefined;


  declare errorCellText: string;


  declare numericMode: 'float' | 'compensated' | 'decimal' | undefined;


  declare decimalScale: number | undefined;

  constructor() {
    super();
    this.formatOverrides = [];
    this.errorCellText = '#ERR';
  }
}
