import { type WarPaginationMessages, type WarPaginationBigNumeric } from './pagination-types.js';
import { type WarPaginationController } from './pagination-controller.js';
import { type PropertyDeclarations } from 'lit';
import { PaginationControlsPropertiesBase } from './pagination-base-controls-properties.js';

/** Declares the breakpoint, locale, big-number and private state properties of the pagination. */
export class PaginationRuntimePropertiesBase extends PaginationControlsPropertiesBase {
  static override properties: PropertyDeclarations = {
    breakpointTarget: { attribute: 'breakpoint-target' },
    focusStrategy: { attribute: 'focus-strategy' },
    keyboardShortcuts: { type: Boolean, attribute: 'keyboard-shortcuts' },
    messages: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    classNames: { attribute: false },
    partStyles: { attribute: false },
    density: { reflect: true },
    unstyled: { type: Boolean, reflect: true },
    testId: { attribute: 'test-id' },
    indexBase: { type: Number, attribute: 'index-base' },
    defaultPage: { type: Number, attribute: 'default-page' },
    defaultPageSize: { type: Number, attribute: 'default-page-size' },
    resetKey: { attribute: 'reset-key' },
    minPageSize: { type: Number, attribute: 'min-page-size' },
    maxCursorHistory: { type: Number, attribute: 'max-cursor-history' },
    numericMode: { attribute: 'numeric-mode' },
    bigTotal: { attribute: 'big-total' },
    bigPage: { attribute: 'big-page' },
    bigPageSize: { attribute: 'big-page-size' },
    controller: { attribute: false },
    retries: { type: Number },
    retryDelay: { type: Number, attribute: 'retry-delay' },
    error: { state: true },
    width: { state: true },
    jumpValue: { state: true },
    jumpError: { state: true },
    announcement: { state: true },
    narrow: { state: true },
    pending: { state: true },
  };

  declare breakpointTarget: 'container' | 'viewport';

  declare focusStrategy: 'sequential' | 'roving';

  /** Arrows, Home, End, PageUp and PageDown change focus or page. */
  declare keyboardShortcuts: boolean;

  /** Per-instance message overrides, keyed like the built-in catalogue. */
  declare messages: WarPaginationMessages | undefined;

  /** Unicode numbering system such as `arab`, `deva` or `thai`. */
  declare numberingSystem: string | undefined;

  /** Extra classes per slot: `item`, `current`, `ellipsis`, a control type. */
  declare classNames: Record<string, string> | undefined;

  /** Inline style per slot, with the same keys as `classNames`. */
  declare partStyles: Record<string, string> | undefined;

  declare density: 'compact' | 'comfortable' | 'spacious';

  /** Removes the built-in look of the controls. */
  declare unstyled: boolean;

  /** Prefix of the `data-testid` set on each control. */
  declare testId: string | undefined;

  /** Whether page values in events and `goToIndex` start at 0 or 1. */
  declare indexBase: 0 | 1;

  /** Seeds the page once at mount; later changes are ignored. */
  declare defaultPage: number | undefined;

  /** Seeds the page size once at mount; later changes are ignored. */
  declare defaultPageSize: number | undefined;

  /** Returns to the first page whenever this value changes. */
  declare resetKey: unknown;

  /** Smallest accepted page size; smaller values are raised. */
  declare minPageSize: number;

  /** Most cursors kept for backward navigation; older ones are dropped. */
  declare maxCursorHistory: number | undefined;

  /** `bigint` keeps totals beyond 2^53 exact through `bigTotal`. */
  declare numericMode: 'number' | 'bigint';

  declare bigTotal: WarPaginationBigNumeric | undefined;

  declare bigPage: WarPaginationBigNumeric | undefined;

  declare bigPageSize: WarPaginationBigNumeric | undefined;

  /** A shared state holder that keeps several pagers in sync. */
  declare controller: WarPaginationController | undefined;

  declare retries: number;

  declare retryDelay: number;

  declare protected width: number;

  declare protected error: unknown;

  declare protected jumpValue: string;

  declare protected jumpError: string;

  declare protected announcement: string;

  declare protected narrow: boolean;

  declare protected pending: boolean;

  constructor() {
    super();
    this.density = 'comfortable';
    this.unstyled = false;
    this.retries = 0;
    this.indexBase = 1;
    this.minPageSize = 1;
    this.numericMode = 'number';
    this.retryDelay = 500;
    this.breakpointTarget = 'container';
    this.focusStrategy = 'sequential';
    this.keyboardShortcuts = false;
    this.width = 0;
    this.jumpValue = '';
    this.jumpError = '';
    this.announcement = '';
    this.narrow = false;
    this.pending = false;
  }
}
