import type { TreeRow } from './tree-model.js';

export type TreeNavigationMode = 'row' | 'cell' | 'hybrid';

export type TreeFocusStrategy = 'sibling' | 'parent' | 'first';

export interface TreeA11yProps {
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  rowHeaderColumn?: string;
  a11yDebugOverlay?: boolean;
  childrenCountProvider?: (id: string) => number | undefined;
  a11yFilterMode?: 'hide' | 'flatten';
  navigationMode?: TreeNavigationMode;
  expandOnRightArrow?: boolean;
  collapseOnLeftArrow?: boolean;
  wrapNavigation?: boolean;
  initialFocusTarget?: 'first-row' | 'first-cell' | (string & {});
  rowAccessibleName?: (row: unknown, id: string) => string | undefined;
  typeahead?: boolean;
  typeaheadTimeout?: number;
  typeaheadColumn?: string;
  typeaheadMatcher?:
    | 'prefix'
    | 'accent-insensitive'
    | ((query: string, label: string, id: string) => boolean);
  focusRecoveryStrategy?: readonly TreeFocusStrategy[];
  preserveFocusOnRefresh?: boolean;
  cellInteractionMode?: boolean;
  enterInteractionKeys?: readonly string[];
  exitInteractionKeys?: readonly string[];
  announcements?: boolean;
  announcementMessages?: Record<string, string>;
  a11yMessages?: Record<string, string>;
  announcementDebounce?: number;
  announcementVerbosity?: 'minimal' | 'standard' | 'verbose';
  onAnnounce?: (message: string) => void;
  locale?: string;
  motion?: 'system' | 'reduce' | 'full';
  animationDuration?: number;
  scrollBehavior?: 'auto' | 'smooth';
  theme?: 'default' | 'high-contrast' | 'light' | 'dark' | 'system';
  forcedColorsAdjust?: 'auto' | 'none';
  highContrastTokens?: Record<string, string>;
  keyBindings?: Record<string, string | readonly string[]>;
  helpDialog?: boolean;
  helpDialogKey?: string;
  minTargetSize?: number;
  scrollPadding?: number;
  focusVisibleOnly?: boolean;
  auditProfiles?: Record<string, readonly string[]>;
}

export interface TreeAuditCriterion {
  id: string;
  title: string;
  level: 'A' | 'AA';
  coverage: 'automated' | 'partial' | 'manual';
  status: 'pass' | 'fail' | 'manual' | 'not-run';
  notes?: string;
}

export interface TreeAuditViolation {
  criterion: string;
  selector: string;
  message: string;
  attribution: 'core' | 'custom-renderer';
}

export interface TreeAuditResult {
  version: 1;
  date: string;
  component: string;
  browser: string;
  configuration: Record<string, unknown>;
  criteria: TreeAuditCriterion[];
  violations: TreeAuditViolation[];
  sampled: boolean;
  timedOut: boolean;
  passed: boolean;
}

export interface TreeFormatOptions {
  /** Overrides plural category selection. */
  plural?: (n: number, locale: string) => string;
  /** Escapes markup characters of interpolated values. */
  escape?: boolean;
  warn?: (message: string) => void;
}

/** Reports one audit violation for an element. */
export type AuditReport = (
  el: Element,
  criterion: string,
  message: string,
) => void;

/** Per-keydown context shared by the keyboard navigation handlers. */
export interface KeyContext {
  event: KeyboardEvent;
  target: HTMLElement;
  row: HTMLElement;
  id: string;
  onCell: boolean;
  field: string | undefined;
  rows: TreeRow[];
  at: number;
  combo: string;
  done: () => true;
  move: (row: TreeRow | undefined, field?: string) => boolean;
}
