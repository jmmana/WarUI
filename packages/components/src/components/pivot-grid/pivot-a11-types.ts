/**
 * WarPivotGrid accessibility (A11): pure helpers for roles, hierarchy
 * attributes, header associations, roving focus, announcements, cell names,
 * sorting, contrast and shortcuts. The element applies them after render.
 */

export type WarPivotGridAriaRole = 'auto' | 'grid' | 'treegrid';

export type WarPivotGridCellVerbosity = 'minimal' | 'standard' | 'detailed';

export type WarPivotGridSortCycle = 'asc-desc' | 'asc-desc-none';

export type WarPivotGridPoliteness = 'polite' | 'assertive';


export interface WarPivotGridCellAriaContext {
  value: unknown;
  formatted: string;
  measure: string;
  aggregate: string;
  showAs?: string;
  rowPath: readonly string[];
  columnPath: readonly string[];
  empty: boolean;
  error?: string;
}


export interface WarPivotGridA11yExtended {
  ariaRole?: WarPivotGridAriaRole;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  restoreFocusOnReturn?: boolean;
  navigableHeaders?: boolean;
  pageSizeMode?: 'viewport' | 'fixed';
  pageSize?: number;
  keyboardShortcuts?: Record<string, string>;
  enableCharacterShortcuts?: boolean;
  expandOnKeys?: 'apg' | 'enter-only';
  focusRingMode?: 'keyboard' | 'always';
  cellAriaVerbosity?: WarPivotGridCellVerbosity;
  cellAriaLabel?: (ctx: WarPivotGridCellAriaContext) => string;
  emptyCellText?: string;
  errorCellText?: string;
  announcements?: boolean;
  announceDebounceMs?: number;
  progressThresholdMs?: number;
  announcementTemplates?: Partial<Record<string, string>>;
  sortCycle?: WarPivotGridSortCycle;
  sortTriggerKey?: 'Enter' | 'Ctrl+Enter';
  allowMemberReorder?: boolean;
  reorderModifier?: 'Alt' | 'Ctrl+Shift';
  a11yStrings?: Partial<Record<string, string>>;
  direction?: 'ltr' | 'rtl' | 'auto';
  forcedColorsAdjust?: 'auto' | 'preserve-data-colors';
  minTargetSize?: number;
  animations?: 'auto' | 'on' | 'off';
  shortcutHelp?: boolean;
  /** Members render with dir=auto so mixed-direction text cannot reorder neighbours. */
  bidiIsolation?: boolean;
  density?: 'compact' | 'standard' | 'comfortable';
  headerWrap?: 'wrap' | 'truncate';
  drillThroughMode?: 'dialog' | 'panel';
}
