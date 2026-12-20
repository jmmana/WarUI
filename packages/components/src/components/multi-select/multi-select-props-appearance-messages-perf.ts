import type { MultiSelectSlotValue, MultiSelectSlotState } from './ms-theme.js';
import { type MultiSelectMachine, type MultiSelectSnapshot, type MultiSelectStorage } from './ms-api.js';
import type { PropertyDeclarations } from 'lit';
import { MultiSelectPropsCreateTouchPaging } from './multi-select-props-create-touch-paging.js';

export class MultiSelectPropsAppearanceMessagesPerf extends MultiSelectPropsCreateTouchPaging {
  static override properties: PropertyDeclarations = {
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    prefixText: { type: String, attribute: 'prefix-text' },
    suffixText: { type: String, attribute: 'suffix-text' },
    defaultValue: { attribute: false },
    classNames: { attribute: false },
    slotStyles: { attribute: false },
    unstyled: { type: Boolean, attribute: 'unstyled', reflect: true },
    size: { type: String, attribute: 'size', reflect: true },
    filterDuringComposition: {
      type: Boolean,
      attribute: 'filter-during-composition',
    },
    announcePoliteness: { type: String, attribute: 'announce-politeness' },
    messages: { attribute: false },
    bidiIsolation: { type: Boolean, attribute: 'bidi-isolation' },
    tagMaxWidth: { type: Number, attribute: 'tag-max-width' },
    truncate: { type: String, attribute: 'truncate' },
    inputDir: { type: String, attribute: 'input-dir' },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    searchMinLength: { type: Number, attribute: 'search-min-length' },
    scrollEndThreshold: { type: Number, attribute: 'scroll-end-threshold' },
    unifiedEvents: { type: Boolean, attribute: 'unified-events' },
    maxReentrantDepth: { type: Number, attribute: 'max-reentrant-depth' },
    beforeChangeTimeout: { type: Number, attribute: 'before-change-timeout' },
    persistence: { attribute: false },
    staleSelection: { type: String, attribute: 'stale-selection' },
    migrate: { attribute: false },
    machine: { attribute: false },
    loop: { type: Boolean, attribute: 'loop' },
    hydrated: { type: Boolean, attribute: 'hydrated', reflect: true },
    containment: { type: String, attribute: 'containment', reflect: true },
    perfMarks: { type: Boolean, attribute: 'perf-marks' },
    markPrefix: { type: String, attribute: 'mark-prefix' },
    devWarnings: { type: Boolean, attribute: 'dev-warnings' },
    emitPerItemEvents: { type: Boolean, attribute: 'emit-per-item-events' },
    coalesceChanges: { type: Boolean, attribute: 'coalesce-changes' },
    changeThrottleMs: { type: Number, attribute: 'change-throttle-ms' },
    prepareIndex: { type: String, attribute: 'prepare-index' },
    popupStrategy: { type: String, attribute: 'popup-strategy' },
    modules: { attribute: false },
  };

  /** Fills the container width (A16-F14). */
  declare fullWidth: boolean;

  /** Text or glyph before the chips (A16-F12). */
  declare prefixText: string;

  /** Text or glyph after the input (A16-F12). */
  declare suffixText: string;

  /** Value restored by resetToDefault() and form reset (A16-F24). */
  declare defaultValue: readonly unknown[] | undefined;

  /** Extra classes per slot, static or state-aware (A17-F14, F16). */
  declare classNames:
    | Readonly<Record<string, MultiSelectSlotValue<MultiSelectSlotState>>>
    | undefined;

  /** Style declarations per slot (A17-F15). */
  declare slotStyles:
    Readonly<Record<string, Readonly<Record<string, string>>>> | undefined;

  /** Drops the built-in look so only structure remains (A17-F19). */
  declare unstyled: boolean;

  /** Height and type scale (A17-F09). */
  declare size: 'sm' | 'md' | 'lg';

  /** Filter while an IME composition is open (A18-F11). */
  declare filterDuringComposition: boolean;

  /** aria-live level of the status region (A18-F07). */
  declare announcePoliteness: 'polite' | 'assertive';

  /** Overrides for announcement texts, with {name} placeholders (A18-F07). */
  declare messages: Readonly<Record<string, string>> | undefined;

  /** Wraps chip labels in bdi so mixed-direction text cannot reorder neighbours (A18-F17). */
  declare bidiIsolation: boolean;

  /** Maximum chip label width in px; 0 means unlimited (A18-F18). */
  declare tagMaxWidth: number;

  /** How a long chip label is cut (A18-F18). */
  declare truncate: 'end' | 'middle' | 'none';

  /** Direction of the typed text (A18-F19). */
  declare inputDir: 'auto' | 'inherit';

  /** Milliseconds before the search event fires (A19-F10). */
  declare searchDebounce: number;

  /** Shortest query that fires search (A19-F10). */
  declare searchMinLength: number;

  /** Pixels from the list end that fire scroll-end (A19-F17). */
  declare scrollEndThreshold: number;

  /** Also dispatch war-event with a common envelope for every event (A19-F03). */
  declare unifiedEvents: boolean;

  /** Nested change events allowed before reentrancy-error (A19-F26). */
  declare maxReentrantDepth: number;

  /** Milliseconds an async confirmation may take (A19-F06). */
  declare beforeChangeTimeout: number;

  /** Where and how the state survives a reload (A20-F19). */
  declare persistence:
    | {
        adapter: MultiSelectStorage;
        key: string;
        fields?: readonly string[];
        ttl?: number;
      }
    | undefined;

  /** What refresh() does with selected values the data no longer has (A20-F12). */
  declare staleSelection: 'keep' | 'flag' | 'remove';

  /** Upgrades older snapshots in setState (A20-F18). */
  declare migrate:
    | ((from: number, snapshot: MultiSelectSnapshot) => MultiSelectSnapshot)
    | undefined;

  /** Shared headless machine this field reports to (A20-F27). */
  declare machine: MultiSelectMachine | undefined;

  /** moveActive wraps at the ends (A20-F11). */
  declare loop: boolean;

  /** Set once the field has rendered on the client (A21-F18). */
  declare hydrated: boolean;

  /** CSS containment of the field (A22-F09). */
  declare containment: 'none' | 'layout' | 'strict';

  /** Records performance marks and measures for open, filter and change (A22-F20). */
  declare perfMarks: boolean;

  /** Prefix of the performance mark names (A22-F20). */
  declare markPrefix: string;

  /** Lists performance advisories for the current configuration (A22-F21). */
  declare devWarnings: boolean;

  /** Also emit tag-add and tag-remove per changed value (A22-F14). */
  declare emitPerItemEvents: boolean;

  /** Merges rapid changes into one event after changeThrottleMs (A22-F15). */
  declare coalesceChanges: boolean;

  /** Window used by coalesceChanges (A22-F15). */
  declare changeThrottleMs: number;

  /** When the search index is warmed up (A22-F16). */
  declare prepareIndex: 'eager' | 'idle' | 'lazy';

  /** How the popup is created and kept (A22-F19). */
  declare popupStrategy: 'lazy' | 'eager' | 'keepAlive';

  /** Loaders of optional modules fetched on demand (A22-F05). */
  declare modules: Readonly<Record<string, () => Promise<unknown>>> | undefined;

  constructor() {
    super();
    this.fullWidth = false;
    this.prefixText = '';
    this.suffixText = '';
    this.defaultValue = undefined;
    this.classNames = undefined;
    this.slotStyles = undefined;
    this.unstyled = false;
    this.size = 'md';
    this.filterDuringComposition = true;
    this.announcePoliteness = 'polite';
    this.messages = undefined;
    this.bidiIsolation = true;
    this.tagMaxWidth = 0;
    this.truncate = 'end';
    this.inputDir = 'inherit';
    this.searchDebounce = 300;
    this.searchMinLength = 0;
    this.scrollEndThreshold = 48;
    this.unifiedEvents = false;
    this.maxReentrantDepth = 5;
    this.beforeChangeTimeout = 5000;
    this.persistence = undefined;
    this.staleSelection = 'keep';
    this.migrate = undefined;
    this.machine = undefined;
    this.loop = false;
    this.hydrated = false;
    this.containment = 'none';
    this.perfMarks = false;
    this.markPrefix = 'war-ms';
    this.devWarnings = false;
    this.emitPerItemEvents = false;
    this.coalesceChanges = false;
    this.changeThrottleMs = 50;
    this.prepareIndex = 'lazy';
    this.popupStrategy = 'lazy';
    this.modules = undefined;
  }
}
