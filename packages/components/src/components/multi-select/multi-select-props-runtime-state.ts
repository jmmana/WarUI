import { getMultiSelectHost } from './multi-select-host.js';
import { ActiveTracker } from '@warlockcode/warui-core/listbox/active-tracker';
import { AsyncSource } from '@warlockcode/warui-core/listbox/async-source';
import { GroupModel, type GroupRow } from '@warlockcode/warui-core/listbox/group-model';
import { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import { OptionModel, type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { SearchEngine } from '@warlockcode/warui-core/listbox/search-engine';
import { MultiSelectKeySet, MultiSelectPageCache } from './ms-large.js';
import { MultiSelectStore } from './ms-api.js';
import { MultiSelectModuleLoader } from './ms-perf.js';
import type { MultiSelectInputModality } from './ms-mobile.js';
import { MultiSelectDedupe } from './ms-safety.js';
import { MultiSelectAnnouncementLog } from './ms-quality.js';
import type { WarMultiSelect } from './war-multi-select.js';
import type { PropertyDeclarations } from 'lit';
import { MultiSelectPropsTemplatesGestures } from './multi-select-props-templates-gestures.js';
import { createModel } from './multi-select-model.js';

let nextId = 0;

export class MultiSelectPropsRuntimeState extends MultiSelectPropsTemplatesGestures {
  static override properties: PropertyDeclarations = {
    tagColorOf: { attribute: false },
    clearable: { type: Boolean },
    reorderable: { type: Boolean },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    groupCount: { type: Boolean, attribute: 'group-count' },
    expanded: { state: true },
    focused: { state: true },
    locale: { reflect: true },
    open: { state: true },
    query: { state: true },
    tick: { state: true },
  };

  /** Returns the colour name (primary, success, warning, danger, info) of one chip. */
  declare tagColorOf: ((value: unknown) => string | undefined) | undefined;

  declare clearable: boolean;

  declare reorderable: boolean;

  declare collapsibleGroups: boolean;

  declare groupCount: boolean;

  declare private expanded: boolean;

  declare private focused: boolean;

  /** Locale of the built-in texts (es, en); other locales fall back to English. */
  declare locale: string;

  declare private open: boolean;

  declare private query: string;

  declare private tick: number;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private asyncTimer: ReturnType<typeof setTimeout> | undefined;

  private customMessage = '';

  private isAsyncStopped = false;

  private readonly uid = `war-multi-select-${++nextId}`;

  private optionModel = new OptionModel<unknown>([]);

  private engine = new SearchEngine<unknown>(this.optionModel);

  private results: readonly OptionItem<unknown>[] = [];

  private readonly tracker = new ActiveTracker<unknown>({
    same: (a, b) => this.optionModel.sameOption(a, b),
  });

  private announcement = '';

  private lastRange = '';

  private bulkMessage = '';

  private source: AsyncSource<unknown> | undefined;

  private unsubscribeSource: (() => void) | undefined;

  private sourceItems: readonly unknown[] | undefined;

  private groupModel: GroupModel<unknown> | undefined;

  private groupRows: readonly GroupRow<unknown>[] | undefined;

  private readonly matchRanges = new Map<string, [number, number][]>();

  private model: MultiValueModel<unknown>;

  private syncing = false;

  private initial: readonly unknown[] = [];

  private initialised = false;

  private readonly seenValues: unknown[] = [];

  private lastTouchX: number | undefined;

  private selectedKeys:
    { src: readonly unknown[]; set: MultiSelectKeySet } | undefined;

  private pagesCache: MultiSelectPageCache | undefined;

  private loadedMarker = -1;

  private silent = false;

  private changeDepth = 0;

  private lastActive = -2;

  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  private searchAbort: AbortController | undefined;

  private requestId = 0;

  private lastQuery = '';

  private lastScrollEnd = -1;

  private readyFired = false;

  private pendingChange: readonly unknown[] | undefined;

  private destroyed = false;

  private persistReady = false;

  private txCounter = 0;

  private storeCache:
    MultiSelectStore<ReturnType<WarMultiSelect['storeState']>> | undefined;

  private readonly perfNames = new Set<string>();

  private coalesced:
    | { first: readonly unknown[]; timer: ReturnType<typeof setTimeout> }
    | undefined;

  private moduleLoader: MultiSelectModuleLoader | undefined;

  private indexReadyFired = false;

  private viewWidth = 0;

  private modality: MultiSelectInputModality = 'none';

  private mobileNow = false;

  private readonly reported = new Set<string>();

  private readonly actionGuard = new MultiSelectDedupe(50);

  /** Every announcement spoken since mount, newest last (A25-F11). */
  readonly announcementLog = new MultiSelectAnnouncementLog();

  private lastLogged = '';

  private past: (readonly unknown[])[] = [];

  private future: (readonly unknown[])[] = [];

  private restoring = false;

  private dragFrom = -1;

  private readonly labelCache = new Map<unknown, string>();

  private treeIndentCache:
    { data: unknown; map: Map<unknown, number> } | undefined;

  constructor() {
    super();
    this.tagColorOf = undefined;
    this.clearable = false;
    this.reorderable = false;
    this.collapsibleGroups = false;
    this.groupCount = false;
    this.expanded = false;
    this.focused = false;
    this.locale = '';
    this.open = false;
    this.query = '';
    this.tick = 0;
    this.model = createModel(getMultiSelectHost(this));
  }
}
