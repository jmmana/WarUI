import { MultiSelectTypeBuffer, type MultiSelectTimingEntry } from './ms-scroll.js';
import { MultiSelectLongPress, type MultiSelectPointerType } from './ms-pointer.js';
import { MultiSelectRequestLog, multiSelectThrottledAnnouncer } from './ms-async.js';
import type { MultiSelectSelectedSort } from './ms-option-view.js';
import type { MsPanelVariant, MsWidthMode } from './ms-placement.js';
import type { MultiSelectDuplicatePolicy } from './ms-options.js';
import type { MultiSelectGroupHeaderContext, MultiSelectOptionContext } from './multi-select-types.js';
import type { PropertyDeclarations } from 'lit';
import { MultiSelectPropsCreateGroupsTree } from './multi-select-props-create-groups-tree.js';

export class MultiSelectPropsTemplatesGestures extends MultiSelectPropsCreateGroupsTree {
  static override properties: PropertyDeclarations = {
    beforeChange: { attribute: false },
    scrollOnOpen: { attribute: 'scroll-on-open' },
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    onTiming: { attribute: false },
    transformResponse: { attribute: false },
    sourceParams: { attribute: false },
    fetchOn: { attribute: 'fetch-on' },
    debugLog: { type: Boolean, attribute: 'debug-log' },
    offlineText: { attribute: 'offline-text' },
    totalTemplate: { attribute: 'total-template' },
    offline: { state: true },
    indicator: { reflect: true },
    optionIcon: { attribute: false },
    optionAvatar: { attribute: false },
    optionMeta: { attribute: false },
    disabledReason: { attribute: false },
    dividerAfter: { attribute: false },
    density: { reflect: true },
    textOverflow: { reflect: true, attribute: 'text-overflow' },
    stableOrder: { type: Boolean, attribute: 'stable-order' },
    selectedSort: { attribute: false },
    optionTemplate: { attribute: false },
    optionClass: { attribute: false },
    groupHeaderTemplate: { attribute: false },
    groupHeaderClass: { attribute: false },
    failedAvatars: { state: true },
    widthMode: { reflect: true, attribute: 'width-mode' },
    panelVariant: { reflect: true, attribute: 'panel-variant' },
    fullscreenBreakpoint: { type: Number, attribute: 'fullscreen-breakpoint' },
    mobileVariant: { attribute: 'mobile-variant' },
    getOptionLabel: { attribute: false },
    getOptionValue: { attribute: false },
    optionKey: { attribute: false },
    valueEquals: { attribute: false },
    duplicatePolicy: { attribute: 'duplicate-policy' },
    isOptionEqual: { attribute: false },
    serialize: { attribute: false },
    parse: { attribute: false },
    lockedField: { attribute: 'locked-field' },
    tagTemplate: { attribute: false },
  };

  declare widthMode: MsWidthMode;

  /** Resolved presentation: dropdown, fullscreen or sheet (set from the breakpoint). */
  declare panelVariant: MsPanelVariant;

  declare fullscreenBreakpoint: number;

  declare mobileVariant: 'fullscreen' | 'sheet';

  private draftBase: readonly unknown[] | undefined;

  /** checkbox, check or none (selection shown by the row state). */
  declare indicator: 'checkbox' | 'check' | 'none';

  declare optionIcon: ((item: unknown) => string | undefined) | undefined;

  /** Image URL per option; initials are drawn when it is missing or fails. */
  declare optionAvatar: ((item: unknown) => string | undefined) | undefined;

  declare optionMeta: ((item: unknown) => string | undefined) | undefined;

  declare disabledReason: ((item: unknown) => string | undefined) | undefined;

  /** Divider after an option: true for a plain rule, a string for a labeled one. */
  declare dividerAfter:
    | ((item: unknown, index: number) => boolean | string | undefined)
    | undefined;

  declare density: 'compact' | 'comfortable';

  declare textOverflow: 'truncate' | 'wrap';

  /** Keep option order frozen while the panel is open (selected-first snapshots at open). */
  declare stableOrder: boolean;

  /** Order of selected values: insertion, options, alpha or a comparator. */
  declare selectedSort: MultiSelectSelectedSort<unknown>;

  /** Replaces the row content; the element keeps role, state and indicator. */
  declare optionTemplate:
    ((ctx: MultiSelectOptionContext) => unknown) | undefined;

  /** Replaces the label of a group header; the header keeps its role, toggle and badge. */
  declare groupHeaderTemplate:
    ((ctx: MultiSelectGroupHeaderContext) => unknown) | undefined;

  /** Extra class on a group header, by group key. */
  declare groupHeaderClass: ((key: string) => string | undefined) | undefined;

  declare optionClass: ((item: unknown) => string | undefined) | undefined;

  declare failedAvatars: ReadonlySet<string>;

  private openSnapshot: ReadonlySet<unknown> | undefined;

  /** Maps any server response to an array or {items,total}. */
  declare transformResponse: ((response: unknown) => unknown) | undefined;

  /** Extra parameters passed to the data source; changing them resets cache and paging. */
  declare sourceParams: Readonly<Record<string, unknown>>;

  /** When the first request runs: mount, focus, open or type (default). */
  declare fetchOn: 'mount' | 'focus' | 'open' | 'type';

  /** Keep a bounded local request log (requestLog.entries). */
  declare debugLog: boolean;

  declare offlineText: string;

  declare totalTemplate: string;

  declare offline: boolean;

  /** Server total from the last response, if reported. */
  serverTotal: number | undefined;

  readonly requestLog = new MultiSelectRequestLog();

  private readonly announceThrottled = multiSelectThrottledAnnouncer(800);

  private readonly announceDebounced = multiSelectThrottledAnnouncer(0);

  /** Position the list on the first or last selected option when the panel opens. */
  declare scrollOnOpen: 'none' | 'first' | 'last';

  /** Remember scroll offset and active option between openings. */
  declare restoreScroll: boolean;

  /** Opt-in timing callback for open, filter and select. */
  declare onTiming: ((entry: MultiSelectTimingEntry) => void) | undefined;

  private savedScroll: { top: number; index: number } | undefined;

  private rangeAnchor = -1;

  private rangeState = true;

  private activeGroup: string | undefined;

  private roveFocus = false;

  private holdTimer: ReturnType<typeof setTimeout> | undefined;

  private lastPointerType: MultiSelectPointerType = 'mouse';

  private downAt = { x: 0, y: 0 };

  private hoverAt = { x: -1, y: -1 };

  private suppressClick = false;

  private keepOpen = false;

  private unlockScroll: (() => void) | undefined;

  private autoSpeed = 0;

  private autoFrame = 0;

  private readonly longPress = new MultiSelectLongPress();

  private drag:
    | {
        start: number;
        state: boolean;
        snapshot: readonly unknown[];
        painted: Map<number, boolean>;
        moved: boolean;
      }
    | undefined;

  private readonly typeBuffer = new MultiSelectTypeBuffer();

  /** Veto (return false) or rewrite (return an array) a change before it commits. */
  declare beforeChange:
    | ((
        next: readonly unknown[],
        details: { previous: readonly unknown[]; reason: string },
      ) => boolean | readonly unknown[] | void)
    | undefined;

  /** Computed label / value / identity for cases a field path cannot express. */
  declare getOptionLabel: ((item: unknown) => unknown) | undefined;

  declare getOptionValue: ((item: unknown) => unknown) | undefined;

  declare optionKey: string | ((item: unknown) => unknown) | undefined;

  /** Alias of isOptionEqual (A02-F09). */
  declare valueEquals: ((a: unknown, b: unknown) => boolean) | undefined;

  /** What to do with options that share a key. */
  declare duplicatePolicy: MultiSelectDuplicatePolicy;

  /** Keys that were duplicated in the last options update. */
  duplicateKeys: readonly unknown[] = [];

  /** Overrides how two values are compared (composite keys, case-insensitive). */
  declare isOptionEqual: ((a: unknown, b: unknown) => boolean) | undefined;

  /** Custom encoder used by toSerialized(); must round-trip with parse. */
  declare serialize: ((value: readonly unknown[]) => string) | undefined;

  declare parse: ((text: string) => readonly unknown[]) | undefined;

  declare lockedField: string | undefined;

  /** Renders the content of each chip. Returns text or a Lit template. */
  declare tagTemplate: ((value: unknown, label: string) => unknown) | undefined;

  constructor() {
    super();
    this.widthMode = 'match';
    this.panelVariant = 'dropdown';
    this.fullscreenBreakpoint = 0;
    this.mobileVariant = 'fullscreen';
    this.indicator = 'none';
    this.optionIcon = undefined;
    this.optionAvatar = undefined;
    this.optionMeta = undefined;
    this.disabledReason = undefined;
    this.dividerAfter = undefined;
    this.density = 'comfortable';
    this.textOverflow = 'truncate';
    this.stableOrder = true;
    this.selectedSort = 'insertion';
    this.optionTemplate = undefined;
    this.groupHeaderTemplate = undefined;
    this.groupHeaderClass = undefined;
    this.optionClass = undefined;
    this.failedAvatars = new Set();
    this.transformResponse = undefined;
    this.sourceParams = {};
    this.fetchOn = 'type';
    this.debugLog = false;
    this.offlineText = 'You are offline';
    this.totalTemplate = 'Showing {shown} of {total}';
    this.offline = false;
    this.scrollOnOpen = 'none';
    this.restoreScroll = false;
    this.onTiming = undefined;
    this.beforeChange = undefined;
    this.getOptionLabel = undefined;
    this.getOptionValue = undefined;
    this.optionKey = undefined;
    this.valueEquals = undefined;
    this.duplicatePolicy = 'keep-all-warn';
    this.isOptionEqual = undefined;
    this.serialize = undefined;
    this.parse = undefined;
    this.lockedField = undefined;
    this.tagTemplate = undefined;
  }
}
