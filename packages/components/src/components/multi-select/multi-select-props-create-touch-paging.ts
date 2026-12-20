import type { PropertyDeclarations } from 'lit';
import { MultiSelectPropsSourceTagsFilter } from './multi-select-props-source-tags-filter.js';

export class MultiSelectPropsCreateTouchPaging extends MultiSelectPropsSourceTagsFilter {
  static override properties: PropertyDeclarations = {
    entryPattern: { attribute: 'entry-pattern' },
    pasteDelimiters: { attribute: 'paste-delimiters' },
    createOption: { attribute: false },
    createHandler: { attribute: false },
    beforeCreate: { attribute: false },
    commitOnBlur: { type: Boolean, attribute: 'commit-on-blur' },
    backspaceEdit: { type: Boolean, attribute: 'backspace-edit' },
    outsideIgnore: { attribute: false },
    outsidePassThrough: {
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    lockScroll: { type: Boolean, attribute: 'lock-scroll' },
    dragSelect: { type: Boolean, attribute: 'drag-select' },
    touchSlop: { type: Number, attribute: 'touch-slop' },
    longPressSelect: { type: Boolean, attribute: 'long-press-select' },
    longPressMs: { type: Number, attribute: 'long-press-ms' },
    optionHeight: { attribute: false },
    stickyGroupHeaders: {
      type: Boolean,
      attribute: 'sticky-group-headers',
      reflect: true,
    },
    selectionOrder: { type: String, attribute: 'selection-order' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    hasMore: { type: Boolean, attribute: 'has-more' },
    totalCount: { type: Number, attribute: 'total-count' },
    pageCacheSize: { type: Number, attribute: 'page-cache-size' },
    pagingMode: { type: String, attribute: 'paging-mode' },
    minQueryLength: { type: Number, attribute: 'min-query-length' },
    resolveBatchSize: { type: Number, attribute: 'resolve-batch-size' },
    anchorOnUpdate: { type: Boolean, attribute: 'anchor-on-update' },
    filterWorker: { type: Boolean, attribute: 'filter-worker' },
    variant: { type: String, attribute: 'variant', reflect: true },
    labelPlacement: {
      type: String,
      attribute: 'label-placement',
      reflect: true,
    },
    helperText: { type: String, attribute: 'helper-text' },
    touchReorderDelay: { type: Number, attribute: 'touch-reorder-delay' },
  };

  declare entryPattern: string | undefined;

  /** Characters that split pasted text (default newline, comma, tab, semicolon). */
  declare pasteDelimiters: string | undefined;

  /** Turns created text into the committed value (for example an object). */
  declare createOption: ((text: string) => unknown) | undefined;

  /** Async persistence hook; the chip is optimistic and rolled back on rejection. */
  declare createHandler:
    ((value: unknown, signal: AbortSignal) => unknown) | undefined;

  /** Return false to cancel a creation, or a string to replace its text. */
  declare beforeCreate: ((text: string) => boolean | string | void) | undefined;

  declare commitOnBlur: boolean;

  /** Backspace on empty input moves the last chip back to text instead of removing it. */
  declare backspaceEdit: boolean;

  /** Elements or selectors whose presses do not dismiss the panel (A13-F16). */
  declare outsideIgnore: readonly (string | Element)[] | undefined;

  /** When false the press that dismisses the panel does not reach the element below (A13-F15). */
  declare outsidePassThrough: boolean;

  /** Prevents page scroll while the panel is open, compensating for the scrollbar (A13-F19). */
  declare lockScroll: boolean;

  /** Pressing an option and dragging over others paints the first toggle result (A13-F06). */
  declare dragSelect: boolean;

  /** Pixels a finger may move before a tap becomes a scroll (A13-F09). */
  declare touchSlop: number;

  /** Touch: tap picks one option and closes; a long-press starts multi-selection (A13-F10). */
  declare longPressSelect: boolean;

  /** Milliseconds of a long-press (A13-F10, F11). */
  declare longPressMs: number;

  /** Hold time before a touch pointer lifts a tag for reordering (A13-F13). */
  declare touchReorderDelay: number;

  /** Per-option height in px used instead of measuring (A11-F03); needs measureOptions. */
  declare optionHeight: ((label: string, index: number) => number) | undefined;

  /** Pins the current group header while scrolling (A11-F04). */
  declare stickyGroupHeaders: boolean;

  /** Order of the committed value: insertion or option order (A11-F08). */
  declare selectionOrder: 'insertion' | 'option';

  /** Rows from the loaded end that trigger load-more (A11-F10). */
  declare loadThreshold: number;

  /** Whether the source has more rows to load (A11-F10). */
  declare hasMore: boolean;

  /** Known total rows of a remote list (A11-F10). */
  declare totalCount: number | undefined;

  /** Pages kept loaded before the least recent is evicted (A11-F11). */
  declare pageCacheSize: number;

  /** How remote pages are requested (A11-F11). */
  declare pagingMode: 'sequential' | 'random';

  /** Shortest query that reaches the data source (A11-F12). */
  declare minQueryLength: number;

  /** Missing values resolved per request (A11-F16). */
  declare resolveBatchSize: number;

  /** Keeps the first visible row in place when options change (A11-F22). */
  declare anchorOnUpdate: boolean;

  /** Filters large lists in time slices off the input path (A11-F14). */
  declare filterWorker: boolean;

  /** Surface of the field (A16-F05). */
  declare variant: 'outlined' | 'filled' | 'borderless';

  /** Where the visible label sits (A16-F08). */
  declare labelPlacement: 'top' | 'floating' | 'inline';

  /** Text under the field, replaced by the error (A16-F09). */
  declare helperText: string;

  constructor() {
    super();
    this.entryPattern = undefined;
    this.pasteDelimiters = undefined;
    this.createOption = undefined;
    this.createHandler = undefined;
    this.beforeCreate = undefined;
    this.commitOnBlur = false;
    this.backspaceEdit = false;
    this.outsideIgnore = undefined;
    this.outsidePassThrough = true;
    this.lockScroll = false;
    this.dragSelect = false;
    this.touchSlop = 10;
    this.longPressSelect = false;
    this.longPressMs = 500;
    this.touchReorderDelay = 400;
    this.optionHeight = undefined;
    this.stickyGroupHeaders = false;
    this.selectionOrder = 'insertion';
    this.loadThreshold = 5;
    this.hasMore = false;
    this.totalCount = undefined;
    this.pageCacheSize = 10;
    this.pagingMode = 'sequential';
    this.minQueryLength = 0;
    this.resolveBatchSize = 100;
    this.anchorOnUpdate = false;
    this.filterWorker = false;
    this.variant = 'outlined';
    this.labelPlacement = 'top';
    this.helperText = '';
  }
}
