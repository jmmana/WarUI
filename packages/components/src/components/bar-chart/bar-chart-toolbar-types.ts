/** Options of the built-in toolbar and context menu of `war-bar-chart`. */
export type WarBarChartTool =
  | 'zoomIn'
  | 'zoomOut'
  | 'zoomSelect'
  | 'pan'
  | 'reset'
  | 'export'
  | 'orientation'
  | 'dataTable'
  | 'fullscreen';

export interface WarBarChartToolState {
  disabled?: boolean;
  hidden?: boolean;
  badge?: string | number;
}

export interface WarBarChartToolItem extends WarBarChartToolState {
  id: WarBarChartTool | (string & {});
  /** Lower numbers move into the overflow menu first. */
  priority?: number;
  label?: string;
  /** A control of your own. */
  type?: 'custom';
  render?: () => unknown;
  run?: () => void;
}

export type WarBarChartExportFormat = 'png' | 'svg' | 'csv' | 'json' | 'pdf';

export interface WarBarChartToolbar {
  visible?: boolean;
  items?: (WarBarChartTool | 'separator' | WarBarChartToolItem)[];
  /** `start` and `end` mirror in rtl; `left` and `right` are physical. */
  position?: 'top' | 'bottom' | 'left' | 'right' | 'start' | 'end';
  align?: 'start' | 'center' | 'end';
  /** Floats over the plot without shrinking it. */
  overlay?: boolean;
  variant?: 'flat' | 'outlined' | 'floating';
  showLabels?: boolean;
  icons?: Partial<Record<string, string>>;
  iconRenderer?: (id: string) => unknown;
  labels?: Partial<Record<string, string>>;
  tooltip?: { enabled?: boolean; delay?: number };
  zoom?: { step?: number };
  reset?: {
    scope?: ('zoom' | 'orientation' | 'table' | 'series' | 'selection')[];
  };
  export?: {
    formats?: WarBarChartExportFormat[];
    fileName?: string;
    scale?: number;
    background?: string;
    dataScope?: 'all' | 'visible';
    csvDelimiter?: string;
    valueFormatter?: (value: number) => string;
  };
  overflow?: boolean | { alwaysShow?: string[] };
  shortcuts?: boolean | { map?: Partial<Record<string, string>> };
  fullscreen?: { fallback?: 'overlay' | 'none' };
}

export interface WarBarChartMenuTarget {
  type: 'bar' | 'axis' | 'legend' | 'background';
  category?: string;
  series?: string;
  value?: number;
}

export interface WarBarChartMenuItem {
  id: string;
  label: string;
  icon?: string;
  action?: (target: WarBarChartMenuTarget) => void;
  checked?: boolean;
  disabled?: boolean;
  shortcut?: string;
  children?: WarBarChartMenuItem[];
}

export interface WarBarChartContextMenu {
  enabled?: boolean;
  items?:
    | WarBarChartMenuItem[]
    | ((target: WarBarChartMenuTarget) => WarBarChartMenuItem[]);
}
