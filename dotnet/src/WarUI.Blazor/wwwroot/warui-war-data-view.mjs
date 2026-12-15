import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-repeat.mjs";
import { t as i } from "./warui-if-defined.mjs";
import { n as a } from "./warui-unsafe-html.mjs";
import { n as o, t as s } from "./warui-features2.mjs";
import { t as c } from "./warui-style-map.mjs";
import { t as l } from "./warui-registration.mjs";
import { t as u } from "./warui-war-element.mjs";
// packages/components/dist/components/data-view/war-data-view.js
var d = {
	idle: [
		"loading",
		"loaded",
		"empty"
	],
	loading: [
		"idle",
		"loaded",
		"empty",
		"error"
	],
	loaded: [
		"idle",
		"loading",
		"refreshing",
		"empty",
		"error"
	],
	empty: [
		"idle",
		"loading",
		"refreshing",
		"loaded",
		"error"
	],
	error: [
		"idle",
		"loading",
		"loaded",
		"empty"
	],
	refreshing: [
		"idle",
		"loading",
		"loaded",
		"empty",
		"error"
	]
}, f = (e) => {
	try {
		return JSON.stringify(e, Object.keys(e).sort());
	} catch {
		return String(Object.keys(e));
	}
}, p = (e) => typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : "", m = () => !1, h = (e) => {
	try {
		return JSON.stringify(e);
	} catch {
		return "";
	}
}, g = (e) => {
	let t = e && typeof e == "object" ? e : {}, n = typeof t.status == "number" ? t.status : void 0;
	return {
		message: typeof t.message == "string" ? t.message : String(e),
		...n === void 0 ? {} : { status: n },
		...typeof t.code == "string" ? { code: t.code } : {},
		cause: e,
		retryable: n === void 0 || n === 408 || n === 429 || n >= 500
	};
}, _ = class l extends u {
	static properties = {
		data: {
			attribute: !1,
			noAccessor: !0
		},
		keyField: { type: String },
		keyFn: { attribute: !1 },
		columns: { attribute: !1 },
		itemTemplate: { attribute: !1 },
		selectedKeys: { attribute: !1 },
		filter: { attribute: !1 },
		compare: { attribute: !1 },
		autoLoad: {
			type: Boolean,
			attribute: "auto-load"
		},
		emptyTemplate: { attribute: !1 },
		noResultsTemplate: { attribute: !1 },
		loadingTemplate: { attribute: !1 },
		skeletonTemplate: { attribute: !1 },
		layoutSkeletonTemplates: { attribute: !1 },
		skeletonCount: { attribute: "skeleton-count" },
		skeletonAnimation: {
			attribute: "skeleton-animation",
			reflect: !0
		},
		loadingDelay: {
			type: Number,
			attribute: "loading-delay"
		},
		errorTemplate: { attribute: !1 },
		refreshIndicator: { attribute: !1 },
		keepDataOnError: { type: Boolean },
		separatorTemplate: { attribute: !1 },
		showSeparators: {
			type: Boolean,
			attribute: "show-separators"
		},
		groupBy: { attribute: "group-by" },
		groupHeaderTemplate: { attribute: !1 },
		groupHeaderLabel: { attribute: !1 },
		groupKeyEquals: { attribute: !1 },
		maxGroupDepth: {
			type: Number,
			attribute: "max-group-depth"
		},
		groupIndent: {
			type: Number,
			attribute: "group-indent"
		},
		groupOptions: { attribute: !1 },
		groupDataSource: { attribute: !1 },
		paging: { attribute: !1 },
		selectionOptions: { attribute: !1 },
		editing: { attribute: !1 },
		reorderable: { type: Boolean },
		a11yRole: { attribute: "a11y-role" },
		messages: { attribute: !1 },
		formatting: { attribute: !1 },
		theme: { attribute: !1 },
		stateOptions: { attribute: !1 },
		indexBar: { attribute: !1 },
		a11y: { attribute: !1 },
		itemInteractive: {
			type: Boolean,
			attribute: "item-interactive"
		},
		reorderOptions: { attribute: !1 },
		onSelectionChange: { attribute: !1 },
		scrollRestoration: { attribute: !1 },
		keyboardNavigation: { attribute: !1 },
		virtualization: { attribute: !1 },
		virtualize: { attribute: !1 },
		groupPageSize: {
			type: Number,
			attribute: !1
		},
		groupLoadMode: { attribute: !1 },
		treeData: { attribute: !1 },
		detail: { attribute: !1 },
		expandedItems: { attribute: !1 },
		layoutGroupHeaderTemplates: { attribute: !1 },
		stickyGroupHeaders: {
			type: Boolean,
			attribute: "sticky-group-headers"
		},
		collapsedGroups: { attribute: !1 },
		expandedGroups: { attribute: !1 },
		groupToggle: { attribute: !1 },
		errorMode: { attribute: "error-mode" },
		loadError: { attribute: !1 },
		preserveScroll: { type: Boolean },
		updateMode: { type: String },
		streamMode: { type: String },
		concurrency: { type: String },
		retryPolicy: { attribute: !1 },
		query: { attribute: !1 },
		insertPosition: { type: String },
		pollingInterval: {
			type: Number,
			attribute: "polling-interval"
		},
		pauseWhenHidden: {
			type: Boolean,
			attribute: "pause-when-hidden"
		},
		cache: { attribute: !1 },
		dataProvider: { attribute: !1 },
		remoteOperations: { attribute: !1 },
		total: { attribute: !1 },
		pageSize: {
			type: Number,
			attribute: "page-size"
		},
		pageIndex: {
			type: Number,
			attribute: "page-index"
		},
		sortDescriptors: { attribute: !1 },
		sortOptions: { attribute: !1 },
		defaultSort: { attribute: !1 },
		sortDropdownLabel: {
			type: String,
			attribute: "sort-dropdown-label"
		},
		showUnsorted: {
			type: Boolean,
			attribute: "show-unsorted"
		},
		multiSort: {
			type: Boolean,
			attribute: "multi-sort"
		},
		comparators: { attribute: !1 },
		collation: { attribute: !1 },
		maxSortLevels: {
			type: Number,
			attribute: "max-sort-levels"
		},
		showSortDirection: {
			type: Boolean,
			attribute: "show-sort-direction"
		},
		sortMenuOpen: { state: !0 },
		onSortChange: { attribute: !1 },
		filterExpression: { attribute: !1 },
		serializeFilter: { attribute: !1 },
		filterDebounce: {
			type: Number,
			attribute: "filter-debounce"
		},
		optimistic: { type: Boolean },
		layout: {
			type: String,
			reflect: !0
		},
		cardTemplate: { attribute: !1 },
		rowColumns: { attribute: !1 },
		stripItemWidth: {
			type: Number,
			attribute: "strip-item-width"
		},
		snap: {
			type: String,
			reflect: !0
		},
		showStripControls: {
			type: Boolean,
			attribute: "show-strip-controls"
		},
		onStripScroll: { attribute: !1 },
		density: {
			type: String,
			reflect: !0
		},
		densityTokens: { attribute: !1 },
		mediaField: {
			type: String,
			attribute: "media-field"
		},
		mediaAltField: {
			type: String,
			attribute: "media-alt-field"
		},
		mediaAspectRatio: {
			type: String,
			attribute: "media-aspect-ratio"
		},
		mediaFit: {
			type: String,
			attribute: "media-fit"
		},
		mediaLazy: {
			type: Boolean,
			attribute: "media-lazy"
		},
		mediaFallbackSrc: {
			type: String,
			attribute: "media-fallback-src"
		},
		mediaPlaceholderTemplate: { attribute: !1 },
		mediaFallbackTemplate: { attribute: !1 },
		imageError: { attribute: !1 },
		mediaRootMargin: {
			type: String,
			attribute: "media-root-margin"
		},
		imageLoad: { attribute: !1 },
		mediaFocalPoint: { attribute: !1 },
		mediaPlaceholder: {
			type: String,
			attribute: "media-placeholder"
		},
		forceMediaRatio: {
			type: Boolean,
			attribute: "force-media-ratio"
		},
		layoutSwitcher: {
			type: Boolean,
			attribute: "layout-switcher"
		},
		layoutModes: { attribute: !1 },
		layoutSwitcherPosition: {
			type: String,
			attribute: "layout-switcher-position"
		},
		onLayoutChange: { attribute: !1 },
		transition: { type: String },
		transitionDuration: {
			type: Number,
			attribute: "transition-duration"
		},
		transitionEasing: {
			type: String,
			attribute: "transition-easing"
		},
		transitionMaxItems: {
			type: Number,
			attribute: "transition-max-items"
		},
		onTransitionStart: { attribute: !1 },
		onTransitionEnd: { attribute: !1 },
		preserveFocus: {
			type: Boolean,
			attribute: "preserve-focus"
		},
		scrollAnchor: {
			type: String,
			attribute: "scroll-anchor"
		},
		responsiveMode: {
			type: String,
			attribute: "responsive-mode"
		},
		minItemWidth: {
			type: Number,
			attribute: "min-item-width"
		},
		maxColumns: {
			type: Number,
			attribute: "max-columns"
		},
		onColumnsChange: { attribute: !1 },
		breakpoints: { attribute: !1 },
		breakpointBasis: {
			type: String,
			attribute: "breakpoint-basis"
		},
		onBreakpointChange: { attribute: !1 },
		activeBreakpoint: { state: !0 },
		tableReflow: {
			type: String,
			attribute: "table-reflow",
			reflect: !0
		},
		reflowBelow: {
			type: Number,
			attribute: "reflow-below"
		},
		tableWidth: { state: !0 },
		stickyHeader: {
			type: Boolean,
			attribute: "sticky-header",
			reflect: !0
		},
		stickyFooter: {
			type: Boolean,
			attribute: "sticky-footer",
			reflect: !0
		},
		stickyOffset: {
			type: Number,
			attribute: "sticky-offset"
		},
		scrollContainer: {
			type: String,
			attribute: "scroll-container",
			reflect: !0
		},
		headerTemplate: { attribute: !1 },
		footerTemplate: { attribute: !1 },
		slots: { attribute: !1 },
		searchText: { attribute: !1 },
		searchable: { type: Boolean },
		searchPlaceholder: { attribute: "search-placeholder" },
		searchCaseSensitive: {
			type: Boolean,
			attribute: "search-case-sensitive"
		},
		searchSensitivity: {
			type: String,
			attribute: "search-sensitivity"
		},
		searchDebounceMs: {
			type: Number,
			attribute: "search-debounce-ms"
		},
		searchMinLength: {
			type: Number,
			attribute: "search-min-length"
		},
		searchOnEnter: {
			type: Boolean,
			attribute: "search-on-enter"
		},
		searchFields: { attribute: !1 },
		searchScopeSelector: {
			type: Boolean,
			attribute: "search-scope-selector"
		},
		searchScope: { attribute: "search-scope" },
		onSearchInput: { attribute: !1 },
		onSearchChange: { attribute: !1 },
		onSearchScopeChange: { attribute: !1 },
		fuzzy: { attribute: !1 },
		facets: { attribute: !1 },
		urlSync: { attribute: !1 },
		mode: { attribute: "mode" },
		dataSource: { attribute: !1 },
		serverCapabilities: { attribute: !1 },
		onQueryError: { attribute: !1 },
		requestFacetCounts: {
			type: Boolean,
			attribute: "request-facet-counts"
		},
		onFacetCountsChange: { attribute: !1 },
		serverFacets: { state: !0 },
		facetCountsLoading: { state: !0 },
		presets: { attribute: !1 },
		presetStorage: { attribute: !1 },
		presetScope: { attribute: !1 },
		defaultPresetId: { attribute: "default-preset-id" },
		onPresetChange: { attribute: !1 },
		activePresetId: { state: !0 },
		presetError: { state: !0 },
		presetSaving: { state: !0 },
		onQueryStateChange: { attribute: !1 },
		showFilterChips: {
			type: Boolean,
			attribute: "show-filter-chips"
		},
		chipGrouping: { attribute: "chip-grouping" },
		chipFormatter: { attribute: !1 },
		onChipRemove: { attribute: !1 },
		showClearAll: {
			type: Boolean,
			attribute: "show-clear-all"
		},
		clearAllScope: { attribute: !1 },
		confirmClearAll: {
			type: Boolean,
			attribute: "confirm-clear-all"
		},
		defaultFilters: { attribute: !1 },
		onClearAll: { attribute: !1 },
		expressionCombineMode: { attribute: "expression-combine-mode" },
		operators: { attribute: !1 },
		facetState: { attribute: !1 },
		now: { attribute: !1 },
		onFilterChange: { attribute: !1 },
		facetTick: { state: !0 },
		highlightMatches: {
			type: Boolean,
			attribute: "highlight-matches"
		},
		searchDraft: { state: !0 },
		toolbarPosition: {
			attribute: "toolbar-position",
			reflect: !0
		},
		templates: { attribute: !1 },
		virtual: { type: Boolean },
		estimatedItemSize: {
			type: Number,
			attribute: "estimated-item-size"
		},
		itemSizeChange: { attribute: !1 },
		responsiveTemplates: { attribute: !1 },
		selectionMode: {
			type: String,
			attribute: "selection-mode"
		},
		sanitizer: { attribute: !1 },
		allowUnsafeHtml: {
			type: Boolean,
			attribute: "allow-unsafe-html"
		},
		locale: { type: String },
		highlight: { attribute: !1 },
		itemRendered: { attribute: !1 },
		itemUpdated: { attribute: !1 },
		itemRemoved: { attribute: !1 },
		viewRendered: { attribute: !1 },
		itemClass: { attribute: !1 },
		itemStyle: { attribute: !1 },
		templateSelector: { attribute: !1 },
		fallbackTemplateKey: { attribute: "fallback-template-key" },
		fieldMap: { attribute: !1 },
		layoutTemplates: { attribute: !1 },
		persistLayout: {
			type: Boolean,
			attribute: "persist-layout"
		},
		persistKey: {
			type: String,
			attribute: "persist-key"
		},
		persistFields: { attribute: !1 },
		storageAdapter: { attribute: !1 },
		deviceProfiles: {
			type: String,
			attribute: "device-profiles"
		},
		pointerAdaptive: {
			type: Boolean,
			attribute: "pointer-adaptive"
		},
		coarsePointerSafeguard: {
			type: Boolean,
			attribute: "coarse-pointer-safeguard"
		},
		hoverActions: {
			type: String,
			attribute: "hover-actions",
			reflect: !0
		},
		gap: { type: String },
		rowGap: {
			type: String,
			attribute: "row-gap"
		},
		columnGap: {
			type: String,
			attribute: "column-gap"
		},
		masonryOrder: {
			type: String,
			attribute: "masonry-order"
		},
		onLayoutComplete: { attribute: !1 },
		stripAtStart: { state: !0 },
		stripAtEnd: { state: !0 },
		showRowHeader: {
			type: Boolean,
			attribute: "show-row-header"
		},
		compactSlots: { attribute: !1 },
		denseSlots: { attribute: !1 },
		gridColumns: {
			type: Number,
			attribute: "grid-columns"
		},
		equalHeightRows: {
			type: Boolean,
			attribute: "equal-height-rows",
			reflect: !0
		},
		groupDescriptors: { attribute: !1 },
		expandedGroupKeys: { attribute: !1 }
	};
	loadingShown = !1;
	loadingTimer;
	groupsSeen = "";
	mediaObserver;
	mediaObserverMargin;
	mediaLoaded = /* @__PURE__ */ new Set();
	flipFirst;
	flipRuns = [];
	restoreFocusKey;
	responsiveObserver;
	lastResponsiveWidth = -1;
	layoutOverridden = !1;
	applyingBreakpoint = !1;
	storedPresets = [];
	restoringState = !1;
	facetUi = {
		expanded: /* @__PURE__ */ new Set(),
		collapsed: /* @__PURE__ */ new Set(),
		search: {}
	};
	preFacet = [];
	scores = /* @__PURE__ */ new Map();
	defaultEmpty = () => t`No data`;
	searchTimer;
	hooked = /* @__PURE__ */ new Map();
	itemSizes = /* @__PURE__ */ new Map();
	virtualTotal = 0;
	virtualKeys = [];
	virtualWindow = {
		start: 0,
		end: 0,
		before: 0,
		after: 0
	};
	persistRestored = !1;
	pointerQuery;
	masonryObserver;
	masonryFrame = 0;
	onDataChange;
	onLoadStateChange;
	onDuplicateKey;
	onError;
	onRowsRendered;
	onItemsChanged;
	onStreamComplete;
	onStreamError;
	onRequestCancelled;
	onRetry;
	onPoll;
	onCacheHit;
	onMutationPending;
	onMutationCommit;
	onMutationRollback;
	onItemClick;
	onGroupExpand;
	onPageChange;
	onQueryChange;
	rowRenderCount = /* @__PURE__ */ new Map();
	source;
	rows = [];
	keyed = /* @__PURE__ */ new Map();
	rowCache = /* @__PURE__ */ new Map();
	dirty = /* @__PURE__ */ new Set();
	state = "idle";
	failure;
	runs = /* @__PURE__ */ new Set();
	currentSignal;
	lastQuery = {};
	queue = Promise.resolve();
	generation = 0;
	queueEpoch = 0;
	stopStream;
	paused = !1;
	emissions = [];
	frame;
	streamDone = !1;
	attempt = 0;
	renderedKeys = [];
	focusedKey;
	announcement = "";
	batchFrame = !1;
	pollTimer;
	pollPaused = !1;
	pollCount = 0;
	reason = "initial";
	requeryQueued = !1;
	pending = /* @__PURE__ */ new Map();
	chains = /* @__PURE__ */ new Map();
	baseline = /* @__PURE__ */ new Map();
	groupStates = /* @__PURE__ */ new Map();
	requeryTimer;
	localCache = /* @__PURE__ */ new Map();
	cacheKeys = [];
	constructor() {
		super(), this.keyField = "", this.columns = [], this.itemTemplate = (e) => this.defaultItem(e), this.selectedKeys = [], this.autoLoad = !0, this.emptyTemplate = this.defaultEmpty, this.loadingTemplate = () => t`Loading`, this.refreshIndicator = () => t`Refreshing`, this.keepDataOnError = !1, this.showSeparators = !0, this.stickyGroupHeaders = !1, this.collapsedGroups = [], this.groupIndent = 16, this.errorMode = "replace", this.preserveScroll = !0, this.updateMode = "immutable", this.streamMode = "snapshot", this.concurrency = "latest-wins", this.insertPosition = "end", this.retryPolicy = { maxAttempts: 1 }, this.query = {}, this.pollingInterval = 0, this.remoteOperations = {}, this.total = null, this.pageSize = 50, this.pageIndex = 0, this.sortDescriptors = [], this.sortOptions = [], this.sortDropdownLabel = "Sort", this.showUnsorted = !0, this.multiSort = !1, this.comparators = {}, this.collation = void 0, this.maxSortLevels = 3, this.showSortDirection = !0, this.sortMenuOpen = !1, this.searchText = "", this.searchable = !1, this.searchPlaceholder = "Search", this.searchCaseSensitive = !1, this.searchDebounceMs = 0, this.searchMinLength = 0, this.searchOnEnter = !1, this.searchFields = void 0, this.searchScopeSelector = !1, this.searchScope = "", this.searchDraft = "", this.fuzzy = void 0, this.facets = [], this.mode = "client", this.serverCapabilities = {}, this.requestFacetCounts = !1, this.serverFacets = {}, this.facetCountsLoading = !1, this.presets = [], this.presetStorage = void 0, this.presetScope = [
			"sort",
			"search",
			"facets",
			"expression"
		], this.defaultPresetId = "", this.activePresetId = "", this.presetError = "", this.presetSaving = !1, this.showFilterChips = !1, this.chipGrouping = "facet", this.showClearAll = !1, this.clearAllScope = [
			"search",
			"facets",
			"expression"
		], this.confirmClearAll = !1, this.defaultFilters = {}, this.expressionCombineMode = "and", this.operators = {}, this.facetState = {}, this.now = () => /* @__PURE__ */ new Date(), this.facetTick = 0, this.highlightMatches = !1, this.toolbarPosition = "top", this.skeletonCount = "auto", this.skeletonAnimation = "pulse", this.loadingDelay = 0, this.filterDebounce = 0, this.groupDescriptors = [], this.optimistic = !1, this.layout = "list", this.gridColumns = 3, this.rowColumns = [], this.showRowHeader = !0, this.stripItemWidth = 180, this.snap = "none", this.showStripControls = !0, this.density = "standard", this.densityTokens = {}, this.mediaFit = "cover", this.selectionMode = "multi", this.virtual = !1, this.estimatedItemSize = 48, this.allowUnsafeHtml = !1, this.mediaLazy = !0, this.mediaRootMargin = "200px", this.forceMediaRatio = !1, this.layoutSwitcher = !1, this.layoutModes = [], this.layoutSwitcherPosition = "toolbar-start", this.transition = "none", this.transitionDuration = 300, this.transitionEasing = "ease", this.transitionMaxItems = 50, this.preserveFocus = !0, this.scrollAnchor = "focused", this.responsiveMode = "none", this.minItemWidth = 200, this.maxColumns = 12, this.breakpointBasis = "container", this.tableReflow = "none", this.reflowBelow = 640, this.tableWidth = 0, this.stickyHeader = !1, this.stickyFooter = !1, this.stickyOffset = 0, this.scrollContainer = "internal", this.templates = {}, this.layoutTemplates = {}, this.persistLayout = !1, this.persistKey = "default", this.persistFields = [
			"layout",
			"density",
			"columns"
		], this.deviceProfiles = "none", this.pointerAdaptive = !1, this.coarsePointerSafeguard = !1, this.hoverActions = "hover", this.gap = "md", this.masonryOrder = "balanced", this.stripAtStart = !0, this.stripAtEnd = !1, this.compactSlots = [], this.denseSlots = [], this.equalHeightRows = !1, this.expandedGroupKeys = [], this.pauseWhenHidden = !0, this.onVisibility = () => {
			document.hidden || this.schedulePoll();
		};
	}
	onVisibility;
	get data() {
		return this.source;
	}
	set data(e) {
		let t = this.source;
		this.detachSource(), this.source = e, e instanceof Promise && e.catch(() => void 0), e === void 0 ? (this.rows = [], this.keyed.clear(), this.rowCache.clear(), this.setLoadState("idle", "unbound"), this.onDataChange?.(0)) : e === null || Array.isArray(e) ? this.accept(e ?? [], "assignment") : (this.setLoadState("idle", "source"), this.isConnected && this.autoLoad && this.load()), this.requestUpdate("data", t);
	}
	get loadState() {
		return this.state;
	}
	get error() {
		return this.failure;
	}
	get signal() {
		return this.currentSignal;
	}
	static features = {
		sort: {
			props: {
				sortOptions: [],
				multiSort: !1
			},
			load: () => import("./warui-sort.mjs")
		},
		search: {
			props: { searchable: !1 },
			load: () => import("./warui-search.mjs")
		},
		layoutSwitcher: {
			props: { layoutSwitcher: !1 },
			load: () => import("./warui-layout-switcher.mjs")
		},
		presets: {
			props: {
				presets: [],
				presetStorage: void 0
			},
			load: () => import("./warui-presets.mjs")
		},
		localGroups: {
			props: { groupBy: void 0 },
			load: () => import("./warui-local-groups.mjs")
		},
		media: {
			props: { mediaField: void 0 },
			load: () => import("./warui-media.mjs")
		},
		facets: {
			props: { facets: [] },
			load: () => import("./warui-facets.mjs")
		},
		stickyWarn: {
			props: {
				stickyHeader: !1,
				stickyFooter: !1
			},
			load: () => import("./warui-sticky-warn.mjs")
		}
	};
	static styles = [
		e`
      [part='facet-histogram'] {
        display: flex;
        align-items: flex-end;
        block-size: 3rem;
        gap: 2px;
      }
      [part='facet-bar'] {
        flex: 1;
        background: currentcolor;
        opacity: 0.6;
        block-size: 0;
      }
      [part='facet-bar'][data-dim='true'] {
        opacity: 0.2;
      }
      [part='facet-bar'][data-level='1'] {
        block-size: 10%;
      }
      [part='facet-bar'][data-level='2'] {
        block-size: 20%;
      }
      [part='facet-bar'][data-level='3'] {
        block-size: 30%;
      }
      [part='facet-bar'][data-level='4'] {
        block-size: 40%;
      }
      [part='facet-bar'][data-level='5'] {
        block-size: 50%;
      }
      [part='facet-bar'][data-level='6'] {
        block-size: 60%;
      }
      [part='facet-bar'][data-level='7'] {
        block-size: 70%;
      }
      [part='facet-bar'][data-level='8'] {
        block-size: 80%;
      }
      [part='facet-bar'][data-level='9'] {
        block-size: 90%;
      }
      [part='facet-bar'][data-level='10'] {
        block-size: 100%;
      }
      [part='skeletons'][data-animation='pulse'] [part='skeleton'] {
        animation: war-dv-pulse 1.4s ease-in-out infinite;
      }
      [part='skeletons'][data-animation='wave'] [part='skeleton'] {
        animation: war-dv-pulse 0.9s linear infinite;
      }
      .war-visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      @keyframes war-dv-pulse {
        50% {
          opacity: 0.45;
        }
      }
      [part='group-header'][data-sticky='true'] {
        position: sticky;
        inset-block-start: 0;
        z-index: var(--war-data-view-sticky-z, 1);
        background: var(--war-data-view-group-header-bg, Canvas);
      }
      @media (prefers-reduced-motion: reduce) {
        [part='skeleton'] {
          animation: none !important;
        }
      }
    `,
		u.styles,
		e`
      :host {
        display: block;
      }
      .items {
        display: block;
      }
      :host([layout='grid']) .items {
        display: grid;
        gap: var(--war-data-view-row-gap, 1rem)
          var(--war-data-view-column-gap, 1rem);
        grid-template-columns: repeat(var(--war-data-view-columns, 3), 1fr);
      }
      :host([layout='grid']) .items > [part='group'] {
        grid-column: 1 / -1;
        margin-block-end: var(--war-data-view-section-spacing, 0);
      }
      :host([layout='grid']) [part='group'] > [role='group'] {
        display: grid;
        gap: var(
          --war-data-view-section-gap,
          var(--war-data-view-row-gap, 1rem)
        );
        grid-template-columns: var(
          --war-data-view-section-columns,
          repeat(var(--war-data-view-columns, 3), 1fr)
        );
      }
      :host([layout='strip']) .items {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        column-gap: var(--war-data-view-column-gap, 0.75rem);
        scroll-behavior: var(--war-data-view-scroll-behavior, smooth);
        scroll-snap-type: var(--war-data-view-snap, none);
      }
      :host([layout='strip']) .items > [role='row'] {
        flex: 0 0 var(--war-data-view-strip-width, 180px);
        scroll-snap-align: var(--war-data-view-snap-align, none);
      }
      @media (prefers-reduced-motion: reduce) {
        :host([layout='strip']) .items {
          scroll-behavior: auto;
        }
      }
      :host([data-custom-layout]) .items {
        position: relative;
      }
      :host([data-custom-layout]) .items > [role='row'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
      }
      :host([layout='masonry']) .items {
        position: relative;
      }
      :host([layout='masonry']) .items > [role='row'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
        box-sizing: border-box;
      }
      :host([equal-height-rows]) .items {
        grid-auto-rows: 1fr;
      }
      [role='row'][tabindex] {
        cursor: pointer;
      }
      :host([layout='table']) [role='row'] {
        display: grid;
        grid-template-columns: var(--war-data-view-row-template, 1fr);
      }
      [data-align='end'] {
        text-align: end;
      }
      .media {
        position: relative;
        overflow: hidden;
        width: 100%;
        background: var(
          --war-data-view-media-placeholder,
          var(--war-color-surface-muted)
        );
        aspect-ratio: var(--war-data-view-media-ratio, auto);
      }
      .media img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: var(--war-data-view-media-fit, cover);
        object-position: var(--war-data-view-media-position, 50% 50%);
      }
      .media[data-state='loaded'] [part='placeholder'],
      .media:not([data-state='error']) [part='fallback'] {
        display: none;
      }
      .media [part='placeholder'],
      .media [part='fallback'] {
        position: absolute;
        inset: 0;
      }
      .media img {
        transition: opacity 200ms ease;
      }
      @media (prefers-reduced-motion: reduce) {
        .media img {
          transition: none;
        }
      }
      .media[data-state='error'] img {
        visibility: hidden;
      }
      :host([sticky-header]) [part='header'],
      :host([sticky-header]) [role='row']:has(> [role='columnheader']) {
        position: sticky;
        top: var(--war-data-view-sticky-offset, 0px);
        z-index: 2;
        background: var(
          --war-data-view-sticky-background,
          var(--war-color-surface)
        );
      }
      :host([sticky-footer]) [part='footer'] {
        position: sticky;
        bottom: 0;
        z-index: 2;
        background: var(
          --war-data-view-sticky-background,
          var(--war-color-surface)
        );
      }
      :host([data-stuck]) [part='header'] {
        box-shadow: var(--war-data-view-stuck-shadow, var(--war-shadow-sm));
      }
      :host([scroll-container='internal']) {
        overflow: auto;
        max-block-size: var(--war-data-view-max-height, none);
        scroll-padding-block: var(--war-data-view-sticky-padding, 0px);
      }
      :host([data-coarse]) [role='row'],
      :host([data-coarse]) button {
        min-block-size: 44px;
        min-inline-size: 44px;
      }
      [data-hover-action] {
        visibility: hidden;
      }
      :host([hover-actions='always']) [data-hover-action],
      :host([data-coarse]) [data-hover-action],
      [role='row']:hover [data-hover-action],
      [role='row']:focus-within [data-hover-action] {
        visibility: visible;
      }
      :host([hover-actions='never']) [data-hover-action] {
        display: none;
      }
      .stack > div {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .stack dt {
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .stack dd {
        margin: 0;
      }
      :host([table-reflow='scroll'][layout='table']) .items {
        overflow-x: auto;
      }
      :host([table-reflow='scroll'][layout='table']) [role='row'] {
        min-width: max-content;
      }
      [data-align='center'] {
        text-align: center;
      }
      [role='gridcell'] {
        padding: var(--war-data-view-item-padding, 0.5rem 0.75rem);
        font-size: max(0.75rem, var(--war-data-view-font-size, 0.9375rem));
      }
      :host([layout='compact']) [role='gridcell'] {
        padding: var(--war-data-view-compact-padding, 0.25rem 0.5rem);
      }
      :host([layout='dense']) [role='gridcell'] {
        padding: var(--war-data-view-dense-padding, 0.125rem 0.375rem);
        font-size: 0.875em;
      }
    `
	];
	get items() {
		return this.rows;
	}
	getSort() {
		return this.sortDescriptors.map((e) => ({ ...e }));
	}
	registerComparator(e, t) {
		this.comparators = {
			...this.comparators,
			[e]: t
		};
	}
	collators = /* @__PURE__ */ new Map();
	collatorFor(e) {
		let t = {
			...this.collation,
			...e
		};
		if (!Object.keys(t).length && !this.locale) return;
		t.locale ??= this.locale || void 0, t.variant && t.locale && (t.locale = `${t.locale}-u-co-${t.variant}`);
		let n = JSON.stringify(t), r = this.collators.get(n);
		if (r === void 0) {
			try {
				let { locale: e, ...n } = t;
				delete n.variant, delete n.nullsPosition, r = new Intl.Collator(e, n), e && Intl.Collator.supportedLocalesOf(e).length === 0 && console.warn(`WarDataView: collation locale "${e}" unsupported`);
			} catch {
				console.warn("WarDataView: invalid collation options"), r = null;
			}
			this.collators.set(n, r);
		}
		return r ?? void 0;
	}
	compareField(e, t, n, r) {
		let i = this.sortOptions.find((t) => t.field === e), a = typeof i?.comparator == "string" ? this.comparators[i.comparator] : i?.comparator, o = this.collation?.locale ?? i?.collation?.locale, s = i?.sortValue && !a ? i.sortValue(n) : n[e], c = i?.sortValue && !a ? i.sortValue(r) : r[e];
		if (a) try {
			let i = a(n[e], r[e], {
				field: e,
				direction: t,
				locale: o
			});
			return typeof i == "number" && !Number.isNaN(i) ? i : (console.warn("WarDataView: comparator returned a non-number"), 0);
		} catch (e) {
			console.error("WarDataView: comparator failed", e);
		}
		if (typeof s == "number" && typeof c == "number") return s - c;
		if (typeof s == "number") return -1;
		if (typeof c == "number") return 1;
		let l = this.collatorFor(i?.collation);
		return l ? l.compare(p(s), p(c)) : p(s).localeCompare(p(c));
	}
	setSort(e, t = "api") {
		let n = e === null ? [] : Array.isArray(e) ? e : [e];
		if (this.sortOptions.length && n.some((e) => !this.sortOptions.some((t) => t.field === e.field))) {
			console.warn("WarDataView: setSort field is not in sortOptions");
			return;
		}
		if (new Set(n.map((e) => e.field)).size !== n.length) {
			console.warn("WarDataView: setSort fields must be unique");
			return;
		}
		let r = this.getSort();
		if (JSON.stringify(r) === JSON.stringify(n)) return;
		this.sortDescriptors = n.map((e) => ({ ...e }));
		let i = n[0], a = i ? this.sortOptions.find((e) => e.field === i.field)?.label ?? i.field : "";
		this.announcement = i ? `Sorted by ${a}, ${i.direction === "desc" ? "descending" : "ascending"}` : "Sorting cleared";
		let o = {
			sort: this.getSort(),
			previousSort: r,
			source: t
		};
		this.onSortChange?.(o), this.emit("sort-change", o);
	}
	clearSort() {
		this.setSort(null, "api");
	}
	addSortLevel(e, t = "asc", n = "api") {
		let r = this.getSort(), i = e ?? this.sortOptions.find((e) => !r.some((t) => t.field === e.field))?.field;
		!i || r.some((e) => e.field === i) ? console.warn("WarDataView: addSortLevel needs an unused field") : r.length >= Math.max(1, this.maxSortLevels) ? console.warn("WarDataView: addSortLevel exceeds maxSortLevels") : this.setSort([...r, {
			field: i,
			direction: t
		}], n);
	}
	removeSortLevel(e, t = "api") {
		let n = this.getSort();
		e < 0 || e >= n.length || (n.splice(e, 1), this.setSort(n, t));
	}
	moveSortLevel(e, t, n = "api") {
		let r = this.getSort();
		e < 0 || e >= r.length || t < 0 || t >= r.length || (r.splice(t, 0, ...r.splice(e, 1)), this.setSort(r, n), this.announcement = `Sort level moved to position ${t + 1} of ${r.length}`);
	}
	rankingActive() {
		return !!(this.fuzzy?.enabled && this.fuzzy.rankResults !== !1 && this.searchText.trim() && !this.sortDescriptors.length);
	}
	getMatchRanges(e, t) {
		let n = this.searchText.trim(), r = p(this.getFieldValue(e, t));
		if (!n || !r) return [];
		if (this.fuzzy?.enabled && n.length > 2) {
			let e = [];
			for (let t of (s.fuzzyMatch?.(r, n, this.fuzzy)?.ranges ?? []).sort((e, t) => e[0] - t[0])) {
				let n = e.at(-1);
				n && t[0] <= n[1] ? n[1] = Math.max(n[1], t[1]) : e.push([...t]);
			}
			return e;
		}
		let i = r.toLowerCase(), a = n.toLowerCase(), o = [];
		for (let e = i.indexOf(a); e !== -1; e = i.indexOf(a, e + a.length)) o.push([e, e + a.length]);
		return o;
	}
	sortLabel() {
		let e = this.sortDescriptors[0];
		if (!e && this.rankingActive()) return `${this.sortDropdownLabel}: Relevance`;
		if (!e) return `${this.sortDropdownLabel}: Unsorted`;
		let t = this.sortOptions.find((t) => t.field === e.field)?.label ?? e.field, n = this.sortDescriptors.length > 1 ? ` +${this.sortDescriptors.length - 1}` : "";
		return `${this.sortDropdownLabel}: ${t} ${e.direction === "desc" ? "↓" : "↑"}${n}`;
	}
	sortTemplate() {
		return this.renderFeature("sort");
	}
	get toolbarContext() {
		return {
			layout: this.layout,
			selectedCount: this.selectedKeys.length,
			query: this.searchText,
			sort: this.sortDescriptors,
			setLayout: (e) => this.setLayout(e, "user"),
			setSort: (e, t = "asc") => this.setSort(e ? {
				field: e,
				direction: t
			} : null, "user"),
			setQuery: (e) => this.setSearch(e, "user")
		};
	}
	toolbarTemplate(e) {
		let r = this.slots?.toolbar;
		if (!r || this.toolbarPosition !== e) return n;
		let i = this.safeTemplate(() => r(this.toolbarContext)), a = (e) => [...e.querySelectorAll("button, input, select, textarea, [tabindex]")].filter((e) => !e.hasAttribute("disabled")), o = (e, t) => a(e).forEach((e, n, r) => e.setAttribute("tabindex", (t ? e === t : n === 0) || r.length === 1 ? "0" : "-1"));
		return t`<div
      role="toolbar"
      aria-label="Toolbar"
      aria-orientation="horizontal"
      part="toolbar"
      @focusin=${(e) => o(e.currentTarget, e.target)}
      @keydown=${(e) => {
			let t = e.key;
			if (t !== "ArrowRight" && t !== "ArrowLeft") return;
			let n = e.currentTarget, r = a(n), i = r.indexOf(e.target);
			i < 0 || e.target.tagName !== "INPUT" && (e.preventDefault(), r[(i + (t === "ArrowRight" ? 1 : r.length - 1)) % r.length].focus());
		}}
    >
      ${i}
    </div>`;
	}
	get slotContext() {
		return {
			total: this.total ?? this.itemCount,
			visibleCount: this.itemCount,
			layout: this.layout
		};
	}
	slotWrapper(e, r) {
		if (!r) return n;
		let i = this.slotTemplate(r);
		return t`<div
      role="group"
      aria-label=${e}
      part=${e.toLowerCase()}
    >
      ${i}
    </div>`;
	}
	slotTemplate(e) {
		if (!e) return n;
		let r = this.slotContext, i = this.safeTemplate(() => e(r));
		return t`${i}`;
	}
	get itemCount() {
		return this.visible().length;
	}
	get emptyContext() {
		return {
			reason: this.emptyReason,
			query: this.searchText,
			layout: this.layout,
			clearFilters: () => this.clearFilters()
		};
	}
	errorContext() {
		return {
			error: this.failure,
			retry: () => {
				this.retry();
			},
			partial: this.rows.length > 0,
			mode: this.errorMode
		};
	}
	setFilterExpression(e) {
		let t = e ? s.validateFilterExpression?.(e, {
			...s.builtInOperators,
			...this.operators
		}) ?? [] : [];
		if (t.length) return t;
		let n = this.getFilters();
		this.filterExpression = e;
		let r = {
			filters: this.getFilters(),
			previousFilters: n,
			source: "api"
		};
		return this.onFilterChange?.(r), this.emit("filter-change", r), [];
	}
	getFilterExpression() {
		return this.filterExpression && structuredClone(this.filterExpression);
	}
	validateFilterExpression(e) {
		return s.validateFilterExpression?.(e, {
			...s.builtInOperators,
			...this.operators
		}) ?? [];
	}
	registerOperator(e, t) {
		this.operators = {
			...this.operators,
			[e]: t
		};
	}
	getActiveFilters() {
		let e = [], t = this.searchText.trim();
		t && e.push({
			id: "search",
			kind: "search",
			label: `Search: "${t}"`
		});
		for (let t of this.facets) {
			let n = o(t), r = this.facetState[n];
			if (!r || !(s.isFacetActive?.(r) ?? !!r)) continue;
			let i = t.label ?? t.field, a;
			if (Array.isArray(r)) a = r.map((e) => e === "\0empty" ? "(Empty)" : e);
			else if ("values" in r) a = r.values;
			else if ("preset" in r || "from" in r || "to" in r) {
				let e = r;
				a = [e.preset ?? `${e.from ?? ""}–${e.to ?? ""}`];
			} else {
				let e = r, n = t.formatValue ?? String;
				a = [`${e.min === void 0 ? "" : n(e.min)}–${e.max === void 0 ? "" : n(e.max)}`];
			}
			if (this.chipGrouping === "value" && a.length > 1) for (let t of a) e.push({
				id: `${n}:${t}`,
				kind: "facet",
				facetId: n,
				values: [t],
				label: `${i}: ${t}`
			});
			else e.push({
				id: n,
				kind: "facet",
				facetId: n,
				values: a,
				label: `${i}: ${a.join(", ")}`
			});
		}
		return this.filterExpression && e.push({
			id: "expression",
			kind: "expression",
			label: "Custom filter"
		}), e.map((e) => ({
			...e,
			label: this.chipFormatter?.(e) ?? e.label
		}));
	}
	removeFilter(e, t = "api") {
		let n = this.getActiveFilters().find((t) => t.id === e);
		if (n) {
			if (n.kind === "search") this.setSearch("", t);
			else if (n.kind === "expression") this.setFilterExpression(void 0);
			else if (n.facetId) {
				let r = this.facetState[n.facetId], i = n.values && Array.isArray(r) && e.includes(":") ? r.filter((e) => !n.values.includes(e)) : n.values && r && !Array.isArray(r) && "values" in r && e.includes(":") ? {
					...r,
					values: r.values.filter((e) => !n.values.includes(e))
				} : null;
				this.setFacetValue(n.facetId, i, t);
			}
			this.onChipRemove?.(n);
		}
	}
	clearAll() {
		if (this.confirmClearAll && !globalThis.confirm("Clear all filters?")) return;
		let e = this.clearAllScope, t = this.getFilters();
		e.includes("search") && this.setSearch("", "user"), e.includes("expression") && (this.filterExpression = void 0), e.includes("facets") && (this.facetState = structuredClone(this.defaultFilters)), e.includes("sort") && this.setSort(null, "user");
		let n = {
			filters: this.getFilters(),
			previousFilters: t,
			source: "user"
		};
		this.onFilterChange?.(n), this.emit("filter-change", n), this.onClearAll?.({ scope: [...e] }), this.emit("clear-all", { scope: [...e] });
	}
	chipsTemplate() {
		let e = this.getActiveFilters();
		return !this.showFilterChips && !this.showClearAll ? n : t`<div part="chips" role="group" aria-label="Active filters">
      ${this.showFilterChips ? e.map((e) => t`<span part="chip" data-kind=${e.kind}
                  >${e.label}
                  <button
                    type="button"
                    part="chip-remove"
                    aria-label=${`Remove filter ${e.label}`}
                    @click=${() => this.removeFilter(e.id, "user")}
                  >
                    ×
                  </button></span
                >`) : n}
      ${this.showClearAll ? t`<button
              type="button"
              part="clear-all"
              ?disabled=${!e.length && !this.sortDescriptors.length}
              @click=${() => this.clearAll()}
            >
              Clear all
            </button>` : n}
    </div>`;
	}
	presetsAdapter() {
		return this.presetStorage ??= s.localPresetStorage();
	}
	getPresets() {
		return [...this.presets.map((e) => ({
			...e,
			builtIn: !0
		})), ...this.storedPresets];
	}
	async loadPresets() {
		try {
			this.storedPresets = await this.presetsAdapter().list(), this.presetError = "";
		} catch (e) {
			this.presetError = e instanceof Error ? e.message : "Presets unavailable";
		}
		this.requestUpdate();
	}
	async savePreset(e, t = !1) {
		let n = e.trim(), r = this.getPresets().find((e) => e.name === n);
		if (!n || r?.builtIn || r && !t) return this.presetError = r ? "A preset with that name exists" : "Name is required", null;
		let i = {
			id: r?.id ?? `preset-${Date.now().toString(36)}-${this.storedPresets.length}`,
			name: n,
			v: 1,
			state: (s.scopedState ?? ((e) => e))(this.getQueryState(), this.presetScope)
		};
		try {
			await this.presetsAdapter().save(i);
		} catch (e) {
			return this.presetError = e instanceof Error ? e.message : "Could not save preset", null;
		}
		return this.storedPresets = [...this.storedPresets.filter((e) => e.id !== i.id), i], this.activePresetId = i.id, this.presetError = "", this.onPresetChange?.({
			action: "save",
			preset: i
		}), this.emit("preset-change", {
			action: "save",
			preset: i
		}), i;
	}
	applyPreset(e) {
		let t = this.getPresets().find((t) => t.id === e);
		if (!t) return !1;
		let n = { ...this.getQueryState() };
		for (let e of this.presetScope) e === "sort" && (n.sort = (t.state.sort ?? []).filter((e) => !this.sortOptions.length || this.sortOptions.some((t) => t.field === e.field))), e === "search" && (n.search = t.state.search ?? "", n.scope = t.state.scope ?? ""), e === "facets" && (n.facets = t.state.facets ?? {}), e === "expression" && (n.expression = t.state.expression);
		return this.setQueryState(n), this.activePresetId = e, this.onPresetChange?.({
			action: "apply",
			preset: t
		}), this.emit("preset-change", {
			action: "apply",
			preset: t
		}), !0;
	}
	async renamePreset(e, t) {
		let n = this.storedPresets.find((t) => t.id === e);
		if (!n || !t.trim() || this.getPresets().some((e) => e.name === t.trim())) return !1;
		let r = {
			...n,
			name: t.trim()
		};
		try {
			await this.presetsAdapter().save(r);
		} catch (e) {
			return this.presetError = e instanceof Error ? e.message : "Could not rename preset", !1;
		}
		return this.storedPresets = this.storedPresets.map((t) => t.id === e ? r : t), this.onPresetChange?.({
			action: "rename",
			preset: r
		}), !0;
	}
	async deletePreset(e) {
		let t = this.storedPresets.find((t) => t.id === e);
		if (!t) return !1;
		try {
			await this.presetsAdapter().remove(e);
		} catch (e) {
			return this.presetError = e instanceof Error ? e.message : "Could not delete preset", !1;
		}
		return this.storedPresets = this.storedPresets.filter((t) => t.id !== e), this.activePresetId === e && (this.activePresetId = ""), this.onPresetChange?.({
			action: "delete",
			preset: t
		}), !0;
	}
	get presetModified() {
		let e = this.getPresets().find((e) => e.id === this.activePresetId);
		return e ? JSON.stringify((s.scopedState ?? ((e) => e))(this.getQueryState(), this.presetScope)) !== JSON.stringify((s.scopedState ?? ((e) => e))({
			v: 1,
			sort: [],
			search: "",
			scope: "",
			facets: {},
			...e.state
		}, this.presetScope)) : !1;
	}
	presetsTemplate() {
		return this.renderFeature("presets");
	}
	getQueryState() {
		return {
			v: 1,
			sort: this.getSort(),
			search: this.searchText,
			scope: this.searchScope,
			facets: this.getFilters(),
			expression: this.getFilterExpression()
		};
	}
	setQueryState(e) {
		this.restoringState = !0;
		let t = e ?? {
			v: 1,
			sort: [],
			search: "",
			scope: "",
			facets: {}
		};
		this.sortDescriptors = t.sort.map((e) => ({ ...e })), this.searchText = t.search, this.searchDraft = t.search, this.searchScope = t.scope, this.facetState = Object.fromEntries(Object.entries(t.facets).filter(([e]) => this.facets.some((t) => o(t) === e))), this.filterExpression = t.expression, this.restoringState = !1, this.announcement = `${this.getActiveFilters().length} filters applied`, this.queryStateChanged();
	}
	queryStateChanged() {
		let e = this.getQueryState();
		this.onQueryStateChange?.(e), this.emit("query-state-change", e);
		let t = this.urlSync;
		if (t?.enabled === !1 || !t || typeof history > "u") return;
		let n = t.paramPrefix ?? "dv.", r = new URLSearchParams(location.search);
		for (let e of [...r.keys()]) e.startsWith(n) && r.delete(e);
		let i = e.sort.length || e.search || e.scope || Object.keys(e.facets).length || e.expression ? [r.toString(), s.serializeQueryState?.(e, n) ?? ""].filter(Boolean).join("&") : r.toString(), a = `${location.pathname}${i ? `?${i}` : ""}${location.hash}`;
		t.mode === "replace" ? history.replaceState(null, "", a) : history.pushState(null, "", a);
	}
	getFilters() {
		return structuredClone(this.facetState);
	}
	setFacetValue(e, t, n = "api") {
		if (!this.facets.find((t) => o(t) === e)) {
			console.warn(`WarDataView: unknown facet "${e}"`);
			return;
		}
		let r = this.getFilters(), i = { ...this.facetState };
		if (t === null || !(s.isFacetActive?.(t) ?? !!t) ? delete i[e] : i[e] = t, JSON.stringify(i) === JSON.stringify(r)) return;
		this.facetState = i;
		let a = {
			filters: this.getFilters(),
			previousFilters: r,
			source: n
		};
		this.onFilterChange?.(a), this.emit("filter-change", a);
	}
	facetPanel() {
		return this.renderFeature("facets");
	}
	get resultCount() {
		return this.itemCount;
	}
	setSearch(e, t = "api") {
		clearTimeout(this.searchTimer);
		let n = e;
		n.length > 500 && (console.warn("WarDataView: search query truncated to 500 characters"), n = n.slice(0, 500)), this.searchDraft = n;
		let r = this.searchText;
		if (r === n) return;
		this.searchText = n;
		let i = {
			query: n,
			previousQuery: r,
			source: t
		};
		this.onSearchChange?.(i), this.emit("search-change", i);
	}
	clearSearch() {
		this.setSearch("", "api");
	}
	flushSearch() {
		this.searchDraft !== this.searchText && this.setSearch(this.searchDraft, "user");
	}
	setSearchScope(e) {
		let t = this.searchScope;
		if (t === e) return;
		this.searchScope = e;
		let n = {
			scope: e,
			previousScope: t
		};
		this.onSearchScopeChange?.(n), this.emit("search-scope-change", n);
	}
	searchFieldList() {
		return this.searchFields?.map((e) => typeof e == "string" ? { field: e } : e);
	}
	searchInput(e) {
		this.searchDraft = e, this.onSearchInput?.({ query: e }), clearTimeout(this.searchTimer), this.searchOnEnter || (e === "" || this.searchDebounceMs <= 0 ? this.setSearch(e, "user") : this.searchTimer = setTimeout(() => this.setSearch(e, "user"), this.searchDebounceMs));
	}
	searchTemplate() {
		return this.renderFeature("search");
	}
	clearFilters() {
		this.setSearch("", "api"), this.filter = void 0, this.filterExpression = void 0, this.updateComplete.then(() => {
			this.shadowRoot?.querySelector("[data-war-row][data-key]")?.focus();
		});
	}
	loadingResult() {
		let e = this.layoutSkeletonTemplates?.[this.layout] ?? this.skeletonTemplate ?? s.defaultSkeleton?.(this);
		if (!e) return t`<div role="status">
        ${this.safeTemplate(this.loadingTemplate)}
      </div>`;
		let n = this.skeletonCount === "auto" ? Math.max(1, Math.min(this.pageSize || 10, 12)) : Math.max(0, Number(this.skeletonCount) || 0);
		return t`<div
      role="status"
      part="skeletons"
      data-animation=${this.skeletonAnimation}
    >
      <span class="war-visually-hidden">Loading</span>
      ${Array.from({ length: n }, (n, r) => t`<div aria-hidden="true" part="skeleton">${this.safeTemplate(() => e(r))}</div>`)}
    </div>`;
	}
	emptyTemplateResult() {
		let e = this.emptyContext, n = e.reason === "filtered" ? this.noResultsTemplate ?? this.emptyTemplate : this.emptyTemplate;
		return t`<div role="status" part="empty">
      ${e.reason === "filtered" && e.query && !this.noResultsTemplate && this.emptyTemplate === this.defaultEmpty ? t`No results for “${e.query}”` : this.safeTemplate(() => n(e))}
    </div>`;
	}
	get showEmpty() {
		return this.state === "empty" || this.state === "loaded" && this.itemCount === 0;
	}
	get emptyReason() {
		return this.rows.length ? "filtered" : "no-data";
	}
	connectedCallback() {
		if (super.connectedCallback(), this.urlSync && this.urlSync.enabled !== !1) {
			let e = s.parseQueryState?.(location.search, this.urlSync.paramPrefix);
			e && this.setQueryState(e);
		}
		document.addEventListener("visibilitychange", this.onVisibility), l.liveViews.add(this), this.addEventListener("scroll", this.onHostScroll), this.autoLoad && this.source && !Array.isArray(this.source) && this.load();
	}
	disconnectedCallback() {
		clearTimeout(this.searchTimer), document.removeEventListener("visibilitychange", this.onVisibility), this.responsiveObserver?.disconnect(), l.liveViews.delete(this), this.removeEventListener("scroll", this.onHostScroll), this.clearPoll(), this.detachSource(), this.mediaObserver?.disconnect(), this.mediaObserver = void 0, this.runHooks(!0), super.disconnectedCallback();
	}
	resolveGap(e) {
		let t = {
			none: "0px",
			xs: "4px",
			sm: "8px",
			md: "16px",
			lg: "24px",
			xl: "32px"
		}, n = String(e ?? "md").trim();
		return n in t ? t[n] : /^\d+(\.\d+)?$/.test(n) ? `${n}px` : /^\d+(\.\d+)?(px|rem|em|%|vw|vh|ch)$/.test(n) ? n : (console.warn(`WarDataView: invalid gap "${n}", using md`), t.md);
	}
	parseRatio(e) {
		if (e === void 0 || e === "none") return;
		let t = String(e).trim(), n = /^(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)$/.exec(t);
		if (n && Number(n[1]) > 0 && Number(n[2]) > 0) return `${n[1]} / ${n[2]}`;
		if (/^\d+(\.\d+)?$/.test(t) && Number(t) > 0) return t;
		console.warn(`WarDataView: invalid media aspect ratio "${t}"`);
	}
	mediaBox(e) {
		return this.renderFeature("media", e);
	}
	getLayout() {
		return this.layout;
	}
	setLayout(e, t = "api") {
		if (this.layoutModes.length && !this.layoutModes.includes(e)) return console.warn(`WarDataView: layout "${e}" is not in layoutModes`), !1;
		!this.applyingBreakpoint && this.breakpoints && (this.layoutOverridden = !0);
		let n = this.layout;
		if (n === e) return !0;
		this.layout = e, this.announcement = `Layout: ${e}`;
		let r = {
			previous: n,
			next: e,
			source: t
		};
		return this.onLayoutChange?.(r), this.emit("layout-change", r), !0;
	}
	layoutSwitcherTemplate() {
		return this.renderFeature("layoutSwitcher");
	}
	scheduleMasonry() {
		this.layout === "masonry" ? (cancelAnimationFrame(this.masonryFrame), this.updateComplete.then(() => {
			this.masonryFrame = requestAnimationFrame(() => this.packMasonry());
		})) : this.masonryObserver?.disconnect();
	}
	packMasonry() {
		let e = this.stripEl();
		if (!e || this.layout !== "masonry") return;
		let t = [...e.querySelectorAll(":scope > [role=\"row\"]")], n = Math.max(1, Math.trunc(Number(this.gridColumns)) || 1), r = (e) => {
			let t = /^([\d.]+)(px|rem|em)?/.exec(e), n = Number(t?.[1] ?? 0);
			return t?.[2] === "rem" || t?.[2] === "em" ? n * 16 : n;
		}, i = r(this.resolveGap(this.rowGap ?? this.gap)), a = r(this.resolveGap(this.columnGap ?? this.gap)), o = (e.clientWidth - a * (n - 1)) / n, s = Array(n).fill(0);
		this.masonryObserver ??= typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(() => this.scheduleMasonry()), this.masonryObserver?.disconnect(), t.forEach((e, t) => {
			e.style.setProperty("width", `${o}px`);
			let r = this.masonryOrder === "sequential" ? t % n : s.indexOf(Math.min(...s));
			e.style.setProperty("transform", `translate(${(this.isRtl() ? -1 : 1) * r * (o + a)}px, ${s[r]}px)`), s[r] = s[r] + e.offsetHeight + i, this.masonryObserver?.observe(e);
		}), e.style.setProperty("height", `${Math.max(0, ...s) - i}px`), this.onLayoutComplete?.({
			columns: n,
			heights: s
		});
	}
	stripEl() {
		return this.renderRoot.querySelector(".items");
	}
	syncStrip() {
		let e = this.layout === "strip" ? this.stripEl() : null;
		if (!e) return;
		getComputedStyle(this).direction;
		let t = Math.max(0, e.scrollWidth - e.clientWidth), n = Math.abs(e.scrollLeft), r = n <= 1, i = n >= t - 1;
		r !== this.stripAtStart && (this.stripAtStart = r), i !== this.stripAtEnd && (this.stripAtEnd = i);
	}
	stripScrolled() {
		this.syncStrip();
		let e = this.stripEl();
		this.onStripScroll?.({
			scrollLeft: e?.scrollLeft ?? 0,
			atStart: this.stripAtStart,
			atEnd: this.stripAtEnd
		});
	}
	stripBehavior() {
		return globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
	}
	stripPage(e) {
		let t = this.stripEl();
		if (!t) return;
		let n = getComputedStyle(this).direction === "rtl";
		t.scrollBy({
			left: e * (n ? -1 : 1) * t.clientWidth,
			behavior: this.stripBehavior()
		});
	}
	scrollToIndex(e, t) {
		if (typeof e == "number" && t) return s.scrollToIndexAligned?.(this, e, t) ?? Promise.resolve();
		if (typeof e == "string") return s.scrollToIndex?.(this, e) ?? !1;
		let n = e, r = this.stripEl(), i = r?.querySelectorAll("[role=\"row\"]");
		r && i?.length && i[Math.max(0, Math.min(i.length - 1, Math.trunc(n)))].scrollIntoView({
			behavior: this.stripBehavior(),
			block: "nearest",
			inline: this.snap === "center" ? "center" : "start"
		});
	}
	setLoadState(e, t) {
		let n = this.state;
		if (n === e) return;
		if (!d[n].includes(e) && m()) throw Error(`Illegal data view transition: ${n} → ${e}`);
		this.state = e, clearTimeout(this.loadingTimer), this.loadingShown = !1, (e === "loading" || e === "refreshing") && (this.loadingDelay > 0 && e === "loading" ? this.loadingTimer = setTimeout(() => {
			this.loadingShown = !0, this.requestUpdate();
		}, this.loadingDelay) : this.loadingShown = !0), n === "loading" && e === "loaded" && this.itemCount && (this.announcement = `Loaded ${this.itemCount} items`);
		let r = {
			previous: n,
			current: e,
			reason: t
		};
		this.onLoadStateChange?.(r), this.emit("load-state-change", r), this.requestUpdate();
	}
	key(e, t) {
		let n = this.keyFn ? this.keyFn(e, t) : this.keyField ? e[this.keyField] : this.fieldMap?.key ? this.getFieldValue(e, "key") : t;
		return typeof n == "string" || typeof n == "number" ? n : t;
	}
	reindex() {
		this.keyed.clear(), (this.treeData ? s.flattenTree?.(this, this.rows) ?? this.rows : this.rows).forEach((e, t) => {
			let n = this.key(e, t);
			this.keyed.has(n) ? (this.onDuplicateKey?.(n), m() && console.warn("WarDataView duplicate key", n)) : this.keyed.set(n, e);
		}), this.selectedKeys = this.selectedKeys.filter((e) => this.keyed.has(e));
		for (let e of this.rowCache.keys()) this.keyed.has(e) || this.rowCache.delete(e);
	}
	getItemByKey(e) {
		return this.keyed.get(e);
	}
	visible() {
		let e = [...this.keyed];
		if (this.mode === "server") return e;
		this.filter && (e = e.filter(([, e]) => this.filter?.(e)));
		let t = (e) => {
			if (this.searchSensitivity && s.foldSearch) return s.foldSearch(this, e);
			let t = e.normalize("NFC"), n = this.searchCaseSensitive ? t : t.toLowerCase();
			return this.highlightOptions().on && this.highlightOptions().ignoreDiacritics ? n.normalize("NFD").replace(/\p{M}/gu, "") : n;
		}, n = this.searchText.trim(), r = this.searchFieldList();
		r && !r.length && n && console.warn("WarDataView: searchFields is empty, search is disabled");
		let i = n.length >= this.searchMinLength && (!r || r.length) ? t(n) : "";
		if (this.scores.clear(), i) {
			let a = this.fuzzy?.enabled ? this.fuzzy : void 0;
			e = e.filter(([e, o]) => {
				let c = (this.searchScope ? r?.filter((e) => e.field === this.searchScope) : r) ?? Object.keys(o).map((e) => ({ field: e })), l = 0;
				for (let e of c) {
					let r = e.accessor ? e.accessor(o) : o[e.field], c = Array.isArray(r) ? r.map(v).join(" ") : v(r);
					if (!c) continue;
					let u = e.weight ?? 1;
					if (a && i.length > 2) {
						let e = s.fuzzyMatch?.(c, n, a);
						e && (l = Math.max(l, e.score * u));
					} else t(c).includes(i) && (l = Math.max(l, u));
				}
				return l > 0 && this.scores.set(e, l), l > 0;
			}), this.fuzzy?.enabled && this.fuzzy.rankResults !== !1 && !this.sortDescriptors.length && e.sort((e, t) => (this.scores.get(t[0]) ?? 0) - (this.scores.get(e[0]) ?? 0));
		}
		let a = this.remoteOperations.filter ? void 0 : this.filterExpression, c = {
			...s.builtInOperators,
			...this.operators
		};
		if (a && (e = e.filter(([, e]) => s.evaluateExpression?.(e, a, c) ?? !0)), this.preFacet = e, this.facets.length && !(a && this.expressionCombineMode === "replace")) {
			let t = this.now();
			e = e.filter(([, e]) => this.facets.every((n) => (s.matchesFacet ?? (() => !0))(e, n, this.facetState[o(n)], t)));
		}
		this.sortDescriptors.length && !this.remoteOperations.sort && e.sort((e, t) => {
			for (let { field: n, direction: r } of this.sortDescriptors) {
				let i = this.sortOptions.find((e) => e.field === n), a = i?.sortValue ? i.sortValue(e[1]) : e[1][n], o = i?.sortValue ? i.sortValue(t[1]) : t[1][n], s = a == null, c = o == null;
				if (s || c) {
					if (s && c) continue;
					return s === ((i?.collation?.nullsPosition ?? this.collation?.nullsPosition) === "first") ? -1 : 1;
				}
				let l = this.compareField(n, r, e[1], t[1]);
				if (l) return r === "desc" ? -l : l;
			}
			return 0;
		}), this.compare && this.insertPosition === "sorted" && e.sort((e, t) => this.compare(e[1], t[1]));
		let l = this.treeData ? s.treeVisible?.(this, e) ?? e : e;
		return this.paging ? s.pageSlice?.(this, l) ?? l : l;
	}
	accept(e, t) {
		if (!Array.isArray(e)) throw TypeError("WarDataView data must resolve to an array");
		let n = this.itemCount, r = this.state === "refreshing";
		this.rows = [...e], this.failure = void 0, this.attempt = 0, this.reindex(), this.setLoadState(this.itemCount ? "loaded" : "empty", t), n !== this.itemCount && (this.footerTemplate || this.slots?.footer ? this.announcement = `Showing ${this.itemCount} of ${this.total ?? this.itemCount}` : r && (this.announcement = `${this.itemCount} items`)), this.onDataChange?.(this.rows.length), this.emit("data-change", { count: this.rows.length }), this.requestUpdate();
	}
	willUpdate(e) {
		if (e.has("selectionMode") && e.get("selectionMode") !== void 0 && s.reconcileSelectionMode?.(this), e.has("virtualization") && this.virtualization?.enabled && (this.virtual = !0), this.groupOptions?.expansionPersistence && s.restoreExpansion?.(this), e.has("mode") && this.mode === "server" && (this.remoteOperations = {
			sort: !0,
			filter: !0,
			paging: !0,
			grouping: !0
		}), e.has("dataSource") && this.dataSource) {
			let e = this.dataSource;
			this.dataProvider = { load: async ({ signal: t, query: n }) => {
				this.facetCountsLoading = this.requestFacetCounts;
				try {
					let r = await e.query(n, { signal: t });
					if (!r || !Array.isArray(r.items) || r.total !== void 0 && r.total !== null && typeof r.total != "number") throw TypeError("dataSource.query must resolve { items, total }");
					return r;
				} catch (e) {
					throw this.facetCountsLoading = !1, t.aborted || this.onQueryError?.(e), e;
				}
			} };
		}
		if (this.mode === "server" && this.hasUpdated && (e.has("searchText") || e.has("searchScope") || e.has("facetState") || e.has("filterExpression")) && this.requery("filter"), !this.hasUpdated && (this.presetStorage || this.presets.length) && this.loadPresets().then(() => {
			this.defaultPresetId && this.applyPreset(this.defaultPresetId);
		}), this.hasUpdated && e.has("urlSync") && this.urlSync?.enabled !== !1) {
			let e = s.parseQueryState?.(location.search, this.urlSync?.paramPrefix);
			e && this.setQueryState(e);
		}
		if (this.hasUpdated && !this.restoringState && (e.has("sortDescriptors") || e.has("searchText") || e.has("searchScope") || e.has("facetState") || e.has("filterExpression")) && queueMicrotask(() => this.queryStateChanged()), (e.has("searchFields") || e.has("searchScope")) && this.searchScope && !this.searchFieldList()?.some((e) => e.field === this.searchScope) && (this.searchScope = ""), (e.has("multiSort") || e.has("maxSortLevels")) && this.hasUpdated) {
			let e = this.multiSort ? Math.max(1, this.maxSortLevels) : 1;
			this.sortDescriptors.length > e && this.setSort(this.getSort().slice(0, e), "api");
		}
		if (e.has("persistLayout") && this.restorePersisted(), (e.has("layout") && e.get("layout") !== void 0 || e.has("density") && e.get("density") !== void 0 || e.has("gridColumns") && e.get("gridColumns") !== void 0) && this.savePersisted(), e.has("layout") && e.get("layout") !== void 0) {
			this.recordFlip();
			let e = this.shadowRoot?.activeElement;
			this.restoreFocusKey = e ? this.focusedKey : void 0, this.preserveFocus || e?.blur(), this.announcement.startsWith("Layout:") || (this.announcement = `Layout: ${this.layout}`);
		}
		if ((e.has("keyField") || e.has("keyFn") || e.has("fieldMap")) && this.reindex(), e.has("dataProvider")) {
			let e = this.dataProvider;
			if (e) {
				if (typeof e.load != "function") throw TypeError("WarDataView dataProvider.load is required");
				this.reason = "initial", this.data = (t) => this.callProvider(e, t);
			}
		} else e.has("query") && this.dataProvider && this.requery("query");
		if (e.has("groupDescriptors") && this.remoteOperations.grouping && (this.groupStates.clear(), this.expandedGroupKeys = [], this.requery("group")), e.has("sortDescriptors") && this.remoteOperations.sort && this.requery("sort"), e.has("filterExpression") && this.remoteOperations.filter && (this.remoteOperations.paging && this.pageIndex !== 0 && (this.pageIndex = 0), this.requery("filter", this.filterDebounce)), (e.has("pageIndex") || e.has("pageSize")) && this.remoteOperations.paging && e.get("pageIndex") !== void 0) {
			let e = {
				pageIndex: this.pageIndex,
				pageSize: this.pageSize
			};
			this.onPageChange?.(e), this.emit("page-change", e), this.requery("page");
		}
		if ((e.has("pollingInterval") || e.has("pauseWhenHidden")) && this.schedulePoll(), (e.has("rowColumns") || e.has("tableWidth")) && this.style.setProperty("--war-data-view-row-template", this.isStacked() ? "1fr" : this.shownColumns().map((e) => e.width ?? "1fr").join(" ") || "1fr"), e.has("density") || e.has("densityTokens")) {
			let e = {
				comfortable: {
					"item-padding": "0.75rem 1rem",
					"font-size": "1rem",
					"media-size": "3rem"
				},
				standard: {
					"item-padding": "0.5rem 0.75rem",
					"font-size": "0.9375rem",
					"media-size": "2.5rem"
				},
				compact: {
					"item-padding": "0.25rem 0.5rem",
					"font-size": "0.875rem",
					"media-size": "2rem"
				}
			}, t = {
				...e[this.density] ?? e.standard,
				...this.densityTokens
			};
			for (let [e, n] of Object.entries(t)) this.style.setProperty(`--war-data-view-${e}`, String(n));
		}
		if ((e.has("gap") || e.has("rowGap") || e.has("columnGap")) && (this.style.setProperty("--war-data-view-row-gap", this.resolveGap(this.rowGap ?? this.gap)), this.style.setProperty("--war-data-view-column-gap", this.resolveGap(this.columnGap ?? this.gap)), this.scheduleMasonry()), e.has("mediaAspectRatio") || e.has("mediaFit") || e.has("mediaLazy") || e.has("mediaFallbackSrc") || e.has("mediaPlaceholderTemplate") || e.has("mediaFallbackTemplate") || e.has("mediaFocalPoint") || e.has("mediaPlaceholder")) {
			let e = this.parseRatio(this.mediaAspectRatio);
			this.style.setProperty("--war-data-view-media-ratio", e ?? "auto"), this.style.setProperty("--war-data-view-media-fit", this.mediaFit === "contain" ? "contain" : "cover");
			let t = this.mediaFocalPoint;
			this.style.setProperty("--war-data-view-media-position", t ? `${t.x * 100}% ${t.y * 100}%` : "50% 50%"), this.mediaPlaceholder ? this.style.setProperty("--war-data-view-media-placeholder", this.mediaPlaceholder) : this.style.removeProperty("--war-data-view-media-placeholder");
		}
		if ((e.has("stickyOffset") || e.has("stickyHeader") || e.has("stickyFooter")) && (this.style.setProperty("--war-data-view-sticky-offset", `${Math.max(0, Number(this.stickyOffset) || 0)}px`), this.style.setProperty("--war-data-view-sticky-padding", `${Math.max(0, Number(this.stickyOffset) || 0) + (this.stickyHeader ? 48 : 0)}px`)), e.has("deviceProfiles") && !this.breakpoints && this.deviceProfiles === "recommended" && (this.breakpoints = l.recommendedProfiles), (e.has("pointerAdaptive") || e.has("coarsePointerSafeguard")) && this.syncPointer(), e.has("tableReflow") && (this.syncResponsiveObserver(), this.measureTable()), (e.has("breakpoints") || e.has("breakpointBasis")) && (this.syncResponsiveObserver(), this.updateBreakpoints()), (e.has("responsiveMode") || e.has("minItemWidth") || e.has("maxColumns")) && (this.lastResponsiveWidth = -1, this.syncResponsiveObserver(), this.updateResponsiveColumns()), e.has("stripItemWidth") && this.style.setProperty("--war-data-view-strip-width", `${Math.max(1, Number(this.stripItemWidth) || 180)}px`), e.has("snap")) {
			let e = this.snap === "start" || this.snap === "center" ? this.snap : "none";
			this.style.setProperty("--war-data-view-snap", e === "none" ? "none" : "x mandatory"), this.style.setProperty("--war-data-view-snap-align", e);
		}
		(e.has("layout") || e.has("data") || e.has("gridColumns") || e.has("masonryOrder")) && this.scheduleMasonry(), e.has("layoutModes") && this.layoutModes.length && !this.layoutModes.includes(this.layout) && this.setLayout(this.layoutModes[0]), (e.has("layout") || e.has("data")) && this.updateComplete.then(() => this.syncStrip()), e.has("gridColumns") && this.style.setProperty("--war-data-view-columns", String(Math.max(1, Math.floor(this.gridColumns) || 1))), (e.has("cardTemplate") || e.has("rowColumns") || e.has("tableWidth") || e.has("templates") || e.has("highlight") || e.has("sanitizer") || e.has("allowUnsafeHtml") || e.has("searchText") && (this.highlight || this.highlightMatches) || e.has("templateSelector") || e.has("fallbackTemplateKey") || e.has("fieldMap") || e.has("layoutTemplates") || e.has("tableReflow") || e.has("mediaField") || e.has("mediaLazy") || e.has("forceMediaRatio") || e.has("compactSlots") || e.has("denseSlots") || e.has("layout") || e.has("itemTemplate") || e.has("columns") || e.has("updateMode")) && this.rowCache.clear(), (e.has("filter") || e.has("keyField") || e.has("keyFn")) && (this.state === "loaded" || this.state === "empty") && this.setLoadState(this.itemCount ? "loaded" : "empty", "filter"), e.has("autoLoad") && this.autoLoad && this.state === "idle" && this.source && !Array.isArray(this.source) && this.load();
	}
	invalidateCache() {
		(this.cache?.store ?? this.localCache).clear(), this.localCache.clear(), this.cacheKeys.length = 0;
	}
	remoteQuery() {
		let e = {};
		return this.mode === "server" && (this.searchText.trim() && (e.search = this.searchText.trim()), this.searchScope && (e.searchScope = this.searchScope), Object.keys(this.facetState).length && (e.facets = this.getFilters()), this.requestFacetCounts && (e.facetCounts = this.facets.map((e) => o(e)))), this.remoteOperations.paging && (e.pageIndex = this.pageIndex, e.pageSize = this.pageSize), this.remoteOperations.grouping && this.groupDescriptors.length && (e.group = this.groupDescriptors.map(({ field: e }) => ({ field: e }))), this.remoteOperations.sort && (e.sort = this.sortDescriptors.map(({ field: e, direction: t }) => ({
			field: e,
			direction: t === "desc" ? "desc" : "asc"
		}))), this.remoteOperations.sort && this.sortDescriptors.length && (e.locale = this.collation?.locale ?? (this.locale || void 0), this.collation && (e.collation = { ...this.collation })), this.remoteOperations.filter && this.filterExpression && (e.filter = this.serializeFilter ? this.serializeFilter(this.filterExpression) : this.filterExpression), e;
	}
	callProvider(e, t) {
		let n = {
			version: 1,
			...t.query,
			...this.remoteQuery()
		}, r = this.reason;
		return this.reason = "refresh", this.onQueryChange?.(n), this.emit("query-change", n), Promise.resolve(e.load({
			signal: t.signal,
			query: n
		}, { reason: r })).then((e) => {
			let t = Array.isArray(e) ? e : e?.items;
			if (!Array.isArray(t)) throw Object.assign(/* @__PURE__ */ Error("WarDataView dataProvider.load must resolve { items }"), { code: "schema" });
			return this.total = Array.isArray(e) ? null : e.total ?? null, !Array.isArray(e) && e.facets && (this.serverFacets = e.facets, this.facetCountsLoading = !1, this.onFacetCountsChange?.(e.facets)), t;
		});
	}
	requery(e, t = 0) {
		this.dataProvider && this.isConnected && (this.reason = e, t > 0 ? (clearTimeout(this.requeryTimer), this.requeryQueued = !0, this.requeryTimer = setTimeout(() => this.runRequery(), t)) : this.requeryQueued || (this.requeryQueued = !0, queueMicrotask(() => this.runRequery())));
	}
	runRequery() {
		this.requeryQueued && (this.requeryQueued = !1, this.requeryTimer = void 0, this.start(this.state === "loaded" || this.state === "empty", this.query));
	}
	get grouped() {
		return !!(this.remoteOperations.grouping && this.groupDescriptors.length);
	}
	async loadGroup(e) {
		let t = this.dataProvider, n = this.groupStates.get(e);
		if (!t || n?.state === "loading" || n?.state === "loaded") return;
		let r = {
			state: "loading",
			items: []
		};
		this.groupStates.set(e, r), this.requestUpdate();
		try {
			let n = await t.load({
				signal: new AbortController().signal,
				query: {
					version: 1,
					...this.query,
					...this.remoteQuery(),
					groupKey: e
				}
			}, { reason: "group" });
			r.items = Array.isArray(n) ? n : n.items, r.state = "loaded";
		} catch (e) {
			r.state = "error", r.error = g(e);
		}
		this.requestUpdate();
	}
	toggleGroup(e) {
		if (Array.isArray(e)) return this.setGroups([e], "toggle", "api");
		let t = this.expandedGroupKeys.includes(e);
		this.expandedGroupKeys = t ? this.expandedGroupKeys.filter((t) => t !== e) : [...this.expandedGroupKeys, e], t || (this.onGroupExpand?.(e), this.emit("group-expand", { key: e }), this.loadGroup(e));
	}
	groupRows() {
		return t`${this.rows.map((e) => {
			let r = e, i = String(r.groupKey), a = this.expandedGroupKeys.includes(i), o = this.groupStates.get(i);
			return t`<div role="row" aria-expanded=${String(a)}>
          <div role="gridcell">
            <button type="button" @click=${() => this.toggleGroup(i)}>
              ${i} (${r.count ?? 0})
            </button>
            ${r.aggregates ? t`<span data-part="aggregates"
                    >${Object.entries(r.aggregates).map(([e, t]) => `${e}: ${t}`).join(", ")}</span
                  >` : n}
          </div>
        </div>
        ${a && o?.state === "loading" ? t`<div role="status">
                ${this.safeTemplate(this.loadingTemplate)}
              </div>` : n}
        ${a && o?.state === "error" ? t`<div role="alert">${o.error?.message}</div>` : n}
        ${a && o?.state === "loaded" ? o.items.map((e, n) => t`<div role="row">
                    <div role="gridcell">
                      ${this.itemTemplate(e, n, this.templateContext(e, n))}
                    </div>
                  </div>`) : n}`;
		})}`;
	}
	get pageCount() {
		return this.total === null ? null : Math.max(1, Math.ceil(this.total / this.pageSize));
	}
	get hasNextPage() {
		return this.total === null ? this.rows.length >= this.pageSize : this.pageIndex + 1 < this.pageCount;
	}
	goToPage(e) {
		let t = this.pageCount === null ? 1e400 : this.pageCount - 1;
		this.pageIndex = Math.max(0, Math.min(t, Math.floor(e) || 0));
	}
	nextPage() {
		this.hasNextPage && this.goToPage(this.pageIndex + 1);
	}
	previousPage() {
		this.goToPage(this.pageIndex - 1);
	}
	lastPage() {
		this.pageCount !== null && this.goToPage(this.pageCount - 1);
	}
	pausePolling() {
		this.pollPaused = !0, this.clearPoll();
	}
	resumePolling() {
		this.pollPaused = !1, this.schedulePoll();
	}
	get polling() {
		return this.pollTimer !== void 0;
	}
	clearPoll() {
		this.pollTimer !== void 0 && clearTimeout(this.pollTimer), this.pollTimer = void 0;
	}
	schedulePoll() {
		this.clearPoll();
		let e = this.source, t = Number(this.pollingInterval);
		!(t > 0) || this.pollPaused || !this.isConnected || this.runs.size || typeof e != "function" || this.pauseWhenHidden && document.hidden || (this.pollTimer = setTimeout(() => {
			this.pollTimer = void 0, this.runs.size || (this.pollCount++, this.onPoll?.(this.pollCount), this.emit("poll", { count: this.pollCount }), this.start(!0, this.query));
		}, t));
	}
	load() {
		return this.reason = this.state === "idle" ? "initial" : "refresh", this.start(!1, this.query);
	}
	reload() {
		return this.load();
	}
	refresh() {
		return this.start(this.state === "loaded" || this.state === "empty" || this.state === "refreshing", this.query);
	}
	async loadFacetOptions(e, t) {
		if (this.mode === "server" && this.dataSource) try {
			let n = (await this.dataSource.query({ facetOptions: {
				facet: e,
				query: t
			} }, { signal: new AbortController().signal })).facets?.[e]?.options;
			n && (this.serverFacets = {
				...this.serverFacets,
				[e]: {
					...this.serverFacets[e],
					options: n
				}
			});
		} catch (e) {
			this.onQueryError?.(e);
		}
	}
	retryQuery() {
		return this.retry();
	}
	retry() {
		return this.runs.size ? Promise.resolve() : this.start(!1, this.lastQuery);
	}
	start(e, t) {
		let n = this.source;
		if (!this.isConnected) return Promise.resolve();
		if (n == null || Array.isArray(n)) return n !== void 0 && this.accept(n ?? [], "load"), Promise.resolve();
		if (typeof n == "object" && ("subscribe" in n || Symbol.asyncIterator in n)) return this.bindStream(n), Promise.resolve();
		let r = { ...t };
		if (this.concurrency === "queue") {
			let t = this.generation, i = this.queueEpoch, a = this.queue.then(() => {
				if (t === this.generation && i === this.queueEpoch && this.isConnected) return this.request(n, e, r);
			});
			return this.queue = a, a;
		}
		return this.concurrency === "latest-wins" && this.cancel(), this.request(n, e, r);
	}
	async request(e, t, n, r = !1) {
		let i = this.cache ? f({
			...n,
			...this.remoteQuery()
		}) : void 0, a = this.cache?.store ?? this.localCache;
		if (i !== void 0 && !t && !r && typeof e == "function") {
			let t = a.get(i);
			if (t) {
				let r = this.cache?.ttl ?? 1e400, o = Date.now() - t.at < r;
				if (o || this.cache?.staleWhileRevalidate) return this.cancel(), this.accept(t.items, "cache"), this.onCacheHit?.({
					key: i,
					stale: !o
				}), this.emit("cache-hit", {
					key: i,
					stale: !o
				}), o ? void 0 : (await this.updateComplete, this.request(e, !0, n, !0));
				a.delete(i);
			}
		}
		let o = {
			controller: new AbortController(),
			previous: this.state === "loaded" || this.state === "refreshing" ? "loaded" : this.state === "empty" ? "empty" : "idle"
		}, s = o.controller.signal;
		this.runs.add(o), this.currentSignal = s, this.lastQuery = n, this.failure = void 0, this.announcement = "";
		let c = this.scrollTop, l = this.scrollLeft;
		this.setLoadState(t ? "refreshing" : "loading", "request");
		let u = Math.max(1, Math.floor(this.retryPolicy.maxAttempts) || 1);
		try {
			for (let r = 1; r <= u; r++) try {
				let r = await (typeof e == "function" ? e({
					signal: s,
					query: n
				}) : e);
				if (s.aborted || !this.isConnected) return;
				this.accept(r, "resolved"), i !== void 0 && (a.set(i, {
					items: r,
					at: Date.now()
				}), this.cacheKeys.includes(i) || this.cacheKeys.push(i)), await this.updateComplete, t && this.preserveScroll && (this.scrollTop = c, this.scrollLeft = l);
				return;
			} catch (t) {
				if (s.aborted || !this.isConnected) return;
				let n = g(t);
				this.onError?.(n), this.emit("error", n);
				let i = this.retryPolicy.shouldRetry?.(n) ?? n.retryable;
				if (r === u || !i || typeof e != "function") {
					this.fail(n);
					return;
				}
				let a = this.retryDelay(r, t);
				this.attempt = r + 1;
				let o = {
					attempt: this.attempt,
					delay: a,
					error: n
				};
				if (this.onRetry?.(o), this.emit("retry", o), this.requestUpdate(), await new Promise((e) => {
					let t = () => {
						clearTimeout(n), s.removeEventListener("abort", t), e();
					}, n = setTimeout(t, a);
					s.addEventListener("abort", t, { once: !0 }), s.aborted && t();
				}), s.aborted) return;
			}
		} finally {
			this.runs.delete(o), this.schedulePoll();
		}
	}
	retryDelay(e, t) {
		let n = this.retryPolicy, r = Math.max(0, n.baseDelay ?? 1e3), i = n.backoff === "none" ? 0 : r * (n.backoff === "exponential" ? 2 ** (e - 1) : 1), a = n.jitter === !0 ? .2 : Math.min(1, Math.max(0, n.jitter || 0));
		if (i *= 1 + (Math.random() * 2 - 1) * a, t && typeof t == "object" && "headers" in t && t.headers instanceof Headers) {
			let e = t.headers.get("Retry-After");
			if (e) {
				let t = Number.isFinite(Number(e)) ? Number(e) * 1e3 : Date.parse(e) - Date.now();
				Number.isFinite(t) && (i = Math.max(i, t));
			}
		}
		return Math.round(i);
	}
	fail(e) {
		let t = !this.rows.length;
		this.failure = e, this.attempt = 0;
		let n = {
			error: e,
			request: { ...this.lastQuery }
		};
		this.loadError?.(n), this.emit("load-error", n), !this.keepDataOnError && this.errorMode !== "inline" && (this.rows = [], this.keyed.clear()), this.setLoadState("error", "rejected"), t && this.updateComplete.then(() => {
			this.state === "error" && this.isConnected && this.renderRoot.querySelector("[role=\"alert\"] button")?.focus();
		});
	}
	cancel() {
		this.queueEpoch++;
		let e = [...this.runs];
		this.runs.clear();
		for (let t of e) t.controller.abort(), this.onRequestCancelled?.(), this.emit("request-cancelled", {});
		e.length && (this.attempt = 0, this.setLoadState(e[0].previous, "cancelled"));
	}
	detachSource() {
		this.generation++, this.cancel();
		let e = this.stopStream;
		this.stopStream = void 0, e?.(), this.frame !== void 0 && cancelAnimationFrame(this.frame), this.frame = void 0, this.emissions = [], this.paused = !1;
	}
	notifyChanged(e) {
		for (let t of typeof e == "string" || typeof e == "number" ? [e] : e) this.keyed.has(t) ? this.dirty.add(t) : m() && console.warn("WarDataView unknown key", t);
		this.requestUpdate();
	}
	setItemField(e, t, n) {
		let r = this.keyed.get(e);
		r ? (r[t] = n, this.notifyChanged(e), this.reindex()) : this.notifyChanged(e);
	}
	batchUpdates(e) {
		this.batchFrame = !0;
		try {
			e();
		} finally {
			this.requestUpdate();
		}
	}
	async scheduleUpdate() {
		this.batchFrame &&= (await new Promise((e) => requestAnimationFrame(() => e())), !1), await super.scheduleUpdate();
	}
	get pendingMutations() {
		return [...this.pending.keys()];
	}
	settle(e, t, n, r, i) {
		for (let e of t) {
			n === "pending" && !this.pending.has(e) && this.baseline.set(e, this.keyed.get(e));
			let t = (this.pending.get(e) ?? 0) + (n === "pending" ? 1 : -1);
			t > 0 ? this.pending.set(e, t) : this.pending.delete(e);
		}
		let a = {
			kind: e,
			keys: t,
			...r ? { error: r } : {},
			...i
		};
		(n === "pending" ? this.onMutationPending : n === "commit" ? this.onMutationCommit : this.onMutationRollback)?.(a), this.emit(`mutation-${n}`, a), this.requestUpdate();
	}
	writer(e) {
		return this.dataProvider?.[e];
	}
	addItems(e) {
		let t = this.writer("insert");
		return t ? this.remoteAdd(e, t) : this.localAdd(e);
	}
	async remoteAdd(e, t) {
		let n = Array.isArray(e) ? e : [e], r = n.map((e, t) => this.key(e, this.rows.length + t));
		this.settle("add", r, "pending", void 0, { items: n }), this.optimistic && this.localAdd(n);
		try {
			let e = await Promise.all(n.map((e) => t(e))), i = [];
			if (e.forEach((e, t) => {
				let n = this.key(e, t);
				n !== r[t] && i.push([r[t], n]);
			}), this.optimistic) {
				for (let [t, n] of i) this.swapKey(t, e[r.indexOf(t)], n);
				this.localUpdate(e.filter((e, t) => r[t] === this.key(e, t)));
			} else this.localAdd(e);
			this.settle("add", r, "commit", void 0, { replaced: i });
		} catch (e) {
			this.optimistic && this.localRemove(r), this.settle("add", r, "rollback", g(e));
		}
	}
	updateItems(e, t = !1) {
		let n = this.writer("update");
		return n ? this.remoteUpdate(e, t, n) : this.localUpdate(e, t);
	}
	async remoteUpdate(e, t, n) {
		let r = Array.isArray(e) ? e : [e], i = r.map((e, t) => this.key(e, t));
		this.settle("update", i, "pending", void 0, { items: r }), this.optimistic && this.localUpdate(r, t);
		let a = Promise.all(i.map((e) => this.chains.get(e) ?? Promise.resolve(void 0))).then(() => Promise.all(r.map((e) => n(e)))), o = a.then(() => void 0, () => void 0);
		for (let e of i) this.chains.set(e, o);
		try {
			let e = await a;
			e.forEach((e, t) => this.baseline.set(i[t], e)), this.localUpdate(e.filter((e, t) => (this.pending.get(i[t]) ?? 0) <= 1), !0), this.settle("update", i, "commit");
		} catch (e) {
			if (this.settle("update", i, "rollback", g(e)), this.optimistic) for (let e of i) {
				let t = this.baseline.get(e);
				!this.pending.has(e) && t && this.keyed.has(e) && this.localUpdate(t, !0);
			}
		}
	}
	removeItems(e) {
		let t = this.writer("remove");
		return t ? this.remoteRemove(e, t) : this.localRemove(e);
	}
	async remoteRemove(e, t) {
		let n = (Array.isArray(e) ? e : [e]).map((e) => typeof e == "object" ? this.key(e, this.rows.indexOf(e)) : e), r = n.map((e) => this.keyed.get(e)).filter(Boolean);
		this.settle("remove", n, "pending", void 0, { items: r }), this.optimistic && this.localRemove(n);
		try {
			await Promise.all(n.map((e) => t(e))), this.optimistic || this.localRemove(n), this.settle("remove", n, "commit");
		} catch (e) {
			this.optimistic && this.localAdd(r), this.settle("remove", n, "rollback", g(e));
		}
	}
	insertLocal(e) {
		this.localAdd(e);
	}
	swapKey(e, t, n) {
		let r = this.rows.map((n, r) => this.key(n, r) === e ? t : n);
		this.selectedKeys = this.selectedKeys.map((t) => t === e ? n : t), this.commitItems(r, {
			added: [n],
			updated: [],
			removed: [e]
		});
	}
	localAdd(e) {
		let t = Array.isArray(e) ? e : [e], n = new Set(this.keyed.keys()), r = [];
		for (let [e, i] of t.entries()) {
			let t = this.key(i, this.rows.length + e);
			if (n.has(t)) {
				if (m()) throw Error(`WarDataView duplicate key: ${t}`);
			} else n.add(t), r.push(t);
		}
		let i = this.insertPosition === "start" ? [...t, ...this.rows] : [...this.rows, ...t];
		this.commitItems(i, {
			added: r,
			updated: [],
			removed: []
		});
	}
	localUpdate(e, t = !1) {
		let n = new Map((Array.isArray(e) ? e : [e]).map((e, t) => [this.key(e, t), e])), r = [], i = this.rows.map((e, i) => {
			let a = this.key(e, i), o = n.get(a);
			return o ? (r.push(a), t ? o : {
				...e,
				...o
			}) : e;
		});
		this.commitItems(i, {
			added: [],
			updated: r,
			removed: []
		});
	}
	localRemove(e) {
		let t = new Set((Array.isArray(e) ? e : [e]).map((e) => typeof e == "object" ? this.key(e, this.rows.indexOf(e)) : e)), n = [...this.keyed.keys()].filter((e) => t.has(e));
		this.commitItems(this.rows.filter((e, n) => !t.has(this.key(e, n))), {
			added: [],
			updated: [],
			removed: n
		});
	}
	upsertItems(e) {
		let t = Array.isArray(e) ? e : [e], n = [...this.rows], r = new Map(n.map((e, t) => [this.key(e, t), t])), i = {
			added: [],
			updated: [],
			removed: []
		}, a = [];
		for (let e of t) {
			let t = this.key(e, n.length + a.length), o = r.get(t);
			o === void 0 ? (r.set(t, n.length), n.push(e), a.push(e), i.added.push(t)) : (n[o] = {
				...n[o],
				...e
			}, i.updated.push(t));
		}
		this.insertPosition === "start" && a.length && n.unshift(...n.splice(n.length - a.length)), this.commitItems(n, i);
	}
	commitItems(e, t) {
		this.accept(e, "items"), this.onItemsChanged?.(t), this.emit("items-changed", t);
	}
	pauseStream() {
		this.paused = !0;
	}
	resumeStream() {
		this.paused = !1, this.flushStream();
	}
	flushStream() {
		if (this.paused || !this.isConnected) return;
		let e = this.emissions.splice(0);
		for (let t of e) Array.isArray(t) ? this.accept(t, "stream") : (t.added?.length && this.addItems(t.added), t.updated?.length && this.updateItems(t.updated), t.removed?.length && this.removeItems(t.removed), this.state === "loading" && this.accept(this.rows, "stream"));
		this.streamDone && this.state === "loading" && this.accept([], "stream-complete");
	}
	bindStream(e) {
		this.detachSource();
		let t = this.generation, n = !1;
		this.streamDone = !1, this.setLoadState("loading", "stream");
		let r = () => t === this.generation && this.isConnected && !n, i = {
			next: (e) => {
				r() && (this.streamMode === "snapshot" ? this.emissions = [e] : this.emissions.push(e), this.frame === void 0 && (this.frame = requestAnimationFrame(() => {
					this.frame = void 0, t === this.generation && this.flushStream();
				})));
			},
			error: (e) => {
				if (!r()) return;
				n = !0, this.emissions = [];
				let t = g(e);
				this.onStreamError?.(t), this.onError?.(t), this.fail(t);
			},
			complete: () => {
				r() && (n = !0, this.streamDone = !0, this.flushStream(), this.onStreamComplete?.());
			}
		};
		try {
			if ("subscribe" in e) {
				let r = e.subscribe(i), a = !1, o = () => {
					a || (a = !0, n = !0, typeof r == "function" ? r() : r.unsubscribe());
				};
				t !== this.generation || !this.isConnected ? o() : this.stopStream = o;
			} else {
				let t = e[Symbol.asyncIterator]();
				this.stopStream = () => {
					n = !0, t.return?.().catch(() => void 0);
				}, (async () => {
					try {
						for (; r();) {
							let e = await t.next();
							if (!r()) return;
							if (e.done) {
								i.complete();
								return;
							}
							i.next(e.value);
						}
					} catch (e) {
						i.error(e);
					}
				})();
			}
		} catch (e) {
			i.error(e);
		}
	}
	safeTemplate(e) {
		try {
			return e();
		} catch {
			return t`Unable to display this content`;
		}
	}
	templateFor(e, n) {
		let r = this.layout === "compact" ? this.compactSlots : this.layout === "dense" ? this.denseSlots : [];
		if (this.isStacked() && this.rowColumns.length) return t`<dl role="presentation" class="stack">
        ${this.shownColumns().map((n) => t`<div role="presentation">
              <dt>${n.header ?? n.field}</dt>
              <dd>${this.cellValue(e, n)}</dd>
            </div>`)}
      </dl>`;
		if (this.layout === "table" && this.rowColumns.length) return t`${this.shownColumns().map((n, r) => t`<div
            role="gridcell"
            data-align=${n.align ?? "start"}
            aria-colindex=${r + 1}
          >
            ${this.cellValue(e, n)}
          </div>`)}`;
		if (r.length) return t`${r.map((t) => p(e[t])).join(" · ")}`;
		let i = this.selectTemplate(e, n), a = (i?.template ?? (this.activeBreakpoint ? this.responsiveTemplates?.[this.activeBreakpoint] : void 0) ?? this.layoutTemplates[this.layout] ?? this.templates[this.layout] ?? (this.layout === "grid" && this.cardTemplate ? this.cardTemplate : this.itemTemplate))(e, n, {
			...this.templateContext(e, n),
			templateKey: i?.key
		});
		return a == null ? (m() && console.warn(`WarDataView: template for "${this.layout}" returned nothing`), t`<span part="empty-item"></span>`) : this.mediaField ? t`${this.mediaBox(e)}${a}` : a;
	}
	rowContent(e, t, n) {
		let r = this.rowCache.get(e), i = m() ? h(t) : "";
		if (r && r.item === t && !this.dirty.has(e)) return m() && this.updateMode === "immutable" && r.snapshot !== i && (console.warn("WarDataView: replace mutated items immutably or use notifyChanged", e), r.snapshot = i), r.template;
		this.dirty.delete(e);
		let a = this.safeTemplate(() => this.templateFor(t, n));
		return this.rowCache.set(e, {
			item: t,
			snapshot: i,
			template: a
		}), this.rowRenderCount.set(e, (this.rowRenderCount.get(e) ?? 0) + 1), this.renderedKeys.push(e), a;
	}
	update(e) {
		let t = !!this.shadowRoot?.activeElement;
		if (super.update(e), t && !this.shadowRoot?.activeElement && this.focusedKey !== void 0) {
			let e = this.visible().findIndex(([e]) => e === this.focusedKey);
			this.renderRoot.querySelectorAll("[data-war-row][tabindex]")[e]?.focus();
		}
	}
	restoreLayoutFocus() {
		let e = this.restoreFocusKey;
		if (this.restoreFocusKey = void 0, e === void 0 || !this.preserveFocus) return;
		let t = this.visible().findIndex(([t]) => t === e), n = this.renderRoot.querySelectorAll("[data-war-row][tabindex]")[t];
		n && (n.focus({ preventScroll: !0 }), this.scrollAnchor === "focused" ? n.scrollIntoView?.({
			block: "nearest",
			inline: "nearest"
		}) : this.scrollAnchor === "top" && (this.scrollTop = 0));
	}
	computeColumns(e, t) {
		return Math.min(Math.max(1, Math.trunc(this.maxColumns) || 1), Math.max(1, Math.floor((e + t) / (this.minItemWidth + t))));
	}
	updateResponsiveColumns() {
		if (this.responsiveMode === "none") return;
		let e = this.responsiveMode === "viewport" ? globalThis.innerWidth : this.getBoundingClientRect().width;
		if (!(e > 0) || Math.abs(e - this.lastResponsiveWidth) < 1) return;
		this.lastResponsiveWidth = e;
		let t = Number.parseFloat(this.resolveGap(this.columnGap ?? this.gap)), n = this.computeColumns(e, Number.isFinite(t) ? t : 0);
		n !== this.gridColumns && (this.gridColumns = n, this.onColumnsChange?.(n), this.emit("columns-change", { columns: n }));
	}
	resetLayoutOverride() {
		this.layoutOverridden = !1, this.updateBreakpoints(!0);
	}
	updateBreakpoints(e = !1) {
		let t = this.breakpoints;
		if (!t) return;
		let n = {
			xs: 0,
			sm: 480,
			md: 768,
			lg: 1024,
			xl: 1280
		}, r = this.breakpointBasis === "viewport" ? globalThis.innerWidth : this.getBoundingClientRect().width;
		if (!(r > 0) && !e) return;
		let i = Object.entries(t).map(([e, t]) => [
			e,
			n[e] ?? Number(e),
			t
		]).filter(([, e]) => Number.isFinite(e)).sort((e, t) => e[1] - t[1]), a = this.activeBreakpoint, o = i.filter(([e, t]) => r >= t - (e === a ? 8 : 0)), s = {};
		for (let [, , e] of o) Object.assign(s, e);
		let c = o.at(-1)?.[0], l = this.activeBreakpoint;
		this.applyingBreakpoint = !0;
		try {
			s.layout && !this.layoutOverridden && (!this.layoutModes.length || this.layoutModes.includes(s.layout) ? this.setLayout(s.layout) : console.warn(`WarDataView: breakpoint layout "${s.layout}" is not in layoutModes`));
		} finally {
			this.applyingBreakpoint = !1;
		}
		if (s.columns !== void 0 && (this.gridColumns = s.columns), s.gap !== void 0 && (this.gap = s.gap), s.density !== void 0 && (this.density = s.density), s.mediaAspectRatio !== void 0 && (this.mediaAspectRatio = s.mediaAspectRatio), c === l) return;
		this.activeBreakpoint = c, this.responsiveTemplates && (this.rowCache.clear(), this.requestUpdate());
		let u = {
			previous: l,
			next: c,
			resolvedOptions: s
		};
		this.onBreakpointChange?.(u), this.emit("breakpoint-change", u);
	}
	measureTable() {
		if (this.tableReflow === "none") return;
		let e = Math.round(this.getBoundingClientRect().width);
		e > 0 && e !== this.tableWidth && (this.tableWidth = e);
	}
	syncResponsiveObserver() {
		this.responsiveObserver?.disconnect(), this.responsiveObserver = void 0, this.responsiveMode === "none" && !this.breakpoints && this.tableReflow === "none" || typeof ResizeObserver > "u" || (this.responsiveObserver = new ResizeObserver(() => requestAnimationFrame(() => {
			this.updateResponsiveColumns(), this.updateBreakpoints(), this.measureTable();
		})), this.responsiveObserver.observe(this));
	}
	isStacked() {
		return this.layout === "table" && this.tableReflow === "stack" && this.tableWidth > 0 && this.tableWidth < this.reflowBelow;
	}
	shownColumns() {
		let e = this.rowColumns;
		if (this.tableReflow === "none" || !this.tableWidth) return e;
		let t = e.filter((e) => !e.hideBelow || this.tableWidth >= e.hideBelow);
		return t.length || !e.length ? t : [[...e].sort((e, t) => (e.priority ?? 99) - (t.priority ?? 99))[0]];
	}
	onHostScroll = () => {
		let e = this.scrollTop > 0;
		this.toggleAttribute("data-stuck", e), this.virtual && this.requestUpdate();
	};
	warnShortContainer() {
		this.feature("stickyWarn")?.warn(this);
	}
	selectTemplate(e, t) {
		if (!this.templateSelector) return;
		let n;
		try {
			n = this.templateSelector(e, t, this.layout);
		} catch (e) {
			m() && console.warn("WarDataView templateSelector threw", e);
		}
		let r = n == null ? void 0 : this.templates[n];
		if (r) return {
			key: n,
			template: r
		};
		m() && console.warn(`WarDataView: no template for key "${String(n)}"`);
		let i = this.fallbackTemplateKey, a = i ? this.templates[i] : void 0;
		return i && a ? {
			key: i,
			template: a
		} : void 0;
	}
	templateContext(e, t) {
		let n = this.key(e, t);
		return {
			item: e,
			index: t,
			layout: this.layout,
			density: this.density,
			columns: this.gridColumns,
			selected: this.selectedKeys.includes(n),
			focused: this.focusedKey === n,
			group: this.groupBy ? p((() => {
				let t = Array.isArray(this.groupBy) ? this.groupBy[0] : this.groupBy;
				return typeof t == "function" ? Array.isArray(this.groupBy) ? void 0 : t(e) : t ? e[t] : void 0;
			})() ?? "Ungrouped") : void 0,
			locale: this.locale,
			breakpoint: this.activeBreakpoint,
			actions: {
				select: () => this.selectItem(n),
				toggle: () => this.toggleSelection(n),
				remove: () => this.removeWithFocus(n)
			},
			format: this.formatHelpers(),
			html: (e) => this.safeHtml(e)
		};
	}
	safeHtml(e) {
		let n = p(e);
		if (this.allowUnsafeHtml && !this.sanitizer) return m() && console.warn("WarDataView: allowUnsafeHtml renders HTML unsanitized"), t`${a(n)}`;
		let r = this.sanitizer ?? s.sanitizeDataViewHtml;
		return r ? t`${a(r(n))}` : t`${n}`;
	}
	formatHelpers() {
		let e = this.locale || void 0;
		return {
			date: (t, n) => {
				let r = t instanceof Date ? t : new Date(String(t));
				return Number.isNaN(r.getTime()) ? "" : new Intl.DateTimeFormat(e, n).format(r);
			},
			number: (t, n) => {
				let r = Number(t);
				return Number.isFinite(r) ? new Intl.NumberFormat(e, n).format(r) : "";
			},
			plural: (t, n) => new Intl.PluralRules(e).select(t) === "one" ? n.one : n.other
		};
	}
	storage() {
		try {
			return this.storageAdapter ?? globalThis.localStorage;
		} catch {
			return;
		}
	}
	storageName() {
		return `war-data-view:${this.persistKey}`;
	}
	restorePersisted() {
		if (this.persistLayout && !this.persistRestored) {
			this.persistRestored = !0;
			try {
				let e = this.storage()?.getItem(this.storageName());
				if (!e) return;
				let t = JSON.parse(e), n = this.layout;
				this.persistFields.includes("layout") && typeof t.layout == "string" && (!this.layoutModes.length || this.layoutModes.includes(t.layout)) && (this.layout = t.layout), this.persistFields.includes("density") && typeof t.density == "string" && (this.density = t.density), this.persistFields.includes("columns") && typeof t.columns == "number" && (this.gridColumns = t.columns), this.layout !== n && (this.announcement = `Layout: ${this.layout}`);
			} catch {
				m() && console.warn("WarDataView: persisted layout is unreadable");
				try {
					this.storage()?.removeItem(this.storageName());
				} catch {}
			}
		}
	}
	savePersisted() {
		if (!this.persistLayout || !this.persistRestored) return;
		let e = {
			layout: this.layout,
			density: this.density,
			columns: this.gridColumns
		}, t = Object.fromEntries(this.persistFields.map((t) => [t, e[t]]));
		try {
			this.storage()?.setItem(this.storageName(), JSON.stringify(t));
		} catch {
			m() && console.warn("WarDataView: storage unavailable, not persisting");
		}
	}
	clearPersistedLayout() {
		try {
			this.storage()?.removeItem(this.storageName());
		} catch {}
	}
	isRtl() {
		return this.dir === "rtl" || this.dir !== "ltr" && getComputedStyle(this).direction === "rtl";
	}
	static recommendedProfiles = {
		0: { layout: "list" },
		600: {
			layout: "grid",
			columns: 3
		},
		1024: {
			layout: "grid",
			columns: 4,
			density: "compact"
		}
	};
	syncPointer() {
		let e = !!((this.pointerAdaptive || this.coarsePointerSafeguard) && globalThis.matchMedia?.("(any-pointer: coarse)").matches);
		this.toggleAttribute("data-coarse", e);
	}
	static customLayouts = /* @__PURE__ */ new Map();
	static liveViews = /* @__PURE__ */ new Set();
	static registerLayout(e) {
		if ([
			"list",
			"grid",
			"compact",
			"dense",
			"table",
			"strip",
			"masonry"
		].includes(e.name) || l.customLayouts.has(e.name)) throw Error(`WarDataView: layout "${e.name}" is already registered`);
		l.customLayouts.set(e.name, e);
		for (let e of l.liveViews) e.requestUpdate();
	}
	static unregisterLayout(e) {
		if (l.customLayouts.delete(e)) for (let t of l.liveViews) t.layout === e && t.setLayout("list", "api"), t.requestUpdate();
	}
	placeCustom() {
		let e = l.customLayouts.get(this.layout), t = this.stripEl();
		if (!e || !t) return;
		let n = [...t.querySelectorAll(":scope > [role=\"row\"]")];
		try {
			let r = n.map((t) => e.measure ? e.measure(t) : {
				width: t.offsetWidth,
				height: t.offsetHeight
			}), i = e.place(r, { width: t.clientWidth });
			n.forEach((e, t) => {
				let n = i[t] ?? {
					x: 0,
					y: 0
				};
				e.style.setProperty("transform", `translate(${n.x}px, ${n.y}px)`);
			}), t.style.setProperty("height", `${Math.max(0, ...i.map((e, t) => e.y + (r[t]?.height ?? 0)))}px`);
		} catch (e) {
			console.error("WarDataView: custom layout failed, falling back to list", e), this.setLayout("list", "api");
		}
	}
	getFieldValue(e, t) {
		let n = this.fieldMap?.[t] ?? t;
		try {
			if (typeof n == "function") return n(e);
			let t = e;
			for (let e of v(n).split(".")) {
				if (t == null) return;
				t = t[e];
			}
			return t;
		} catch {
			m() && console.warn(`WarDataView: fieldMap accessor for "${t}" threw`);
			return;
		}
	}
	highlightOptions() {
		let e = this.highlight, t = typeof e == "object" ? e : {};
		return {
			on: !!e,
			fields: t.fields ?? [
				"title",
				"subtitle",
				"description"
			],
			caseSensitive: t.caseSensitive ?? !1,
			ignoreDiacritics: t.ignoreDiacritics ?? !0,
			className: t.className ?? ""
		};
	}
	highlightText(e, n = this.searchText) {
		let r = this.highlightOptions(), i = n.split(/\s+/).filter(Boolean);
		if (!i.length || !e) return t`${e}`;
		let a = (e) => {
			let t = "", n = [], i = 0;
			for (let a of e) {
				let e = a;
				this.searchSensitivity && s.foldSearch ? e = s.foldSearch(this, a) : r.ignoreDiacritics && (e = e.normalize("NFD").replace(/\p{M}/gu, "")), !this.searchSensitivity && !r.caseSensitive && (e = e.toLowerCase());
				for (let t = 0; t < e.length; t++) n.push(i);
				t += e, i += a.length;
			}
			return n.push(i), {
				text: t,
				origin: n
			};
		}, o = a(e), c = [];
		for (let e of i) {
			let t = a(e).text;
			if (t) for (let e = o.text.indexOf(t); e !== -1; e = o.text.indexOf(t, e + t.length)) c.push([o.origin[e], o.origin[e + t.length]]);
		}
		if (!c.length) return t`${e}`;
		c.sort((e, t) => e[0] - t[0]);
		let l = [];
		for (let e of c) {
			let t = l.at(-1);
			t && e[0] <= t[1] ? t[1] = Math.max(t[1], e[1]) : l.push([...e]);
		}
		let u = [], d = 0;
		for (let [n, i] of l) n > d && u.push(t`${e.slice(d, n)}`), u.push(t`<mark class=${r.className}>${e.slice(n, i)}</mark>`), d = i;
		return d < e.length && u.push(t`${e.slice(d)}`), t`${u}`;
	}
	highlighted(e, n, r) {
		let i = this.highlightOptions(), a = p(r);
		if (this.highlightMatches && this.searchText.trim()) {
			let r = this.getMatchRanges(e, n);
			if (r.length) {
				let e = [], n = 0;
				for (let [i, o] of r) i > n && e.push(t`${a.slice(n, i)}`), e.push(t`<mark>${a.slice(i, o)}</mark>`), n = o;
				return e.push(t`${a.slice(n)}`), t`${e}`;
			}
		}
		return i.on && this.searchText.trim() && i.fields.includes(n) ? this.highlightText(a) : t`${a}`;
	}
	defaultItem(e) {
		let r = this.getFieldValue(e, "title"), i = this.getFieldValue(e, "subtitle"), a = this.getFieldValue(e, "description"), o = this.getFieldValue(e, "image"), s = this.getFieldValue(e, "badge");
		return [
			r,
			i,
			a,
			o,
			s
		].every((e) => e === void 0) ? t`${Object.values(e).map(p).join(" · ")}` : t`${o ? t`<img part="image" alt="" src=${p(o)} />` : n}
      <span part="title">${this.highlighted(e, "title", r)}</span>
      <span part="subtitle"
        >${this.highlighted(e, "subtitle", i)}</span
      >
      <span part="description"
        >${this.highlighted(e, "description", a)}</span
      >
      ${s === void 0 ? n : t`<span part="badge">${p(s)}</span>`}`;
	}
	rowLabel(e) {
		if (!this.fieldMap?.title) return;
		let t = this.getFieldValue(e, "title");
		return t == null ? void 0 : v(t);
	}
	recordFlip() {
		if (!this.flipEnabled()) return;
		let e = this.getBoundingClientRect(), t = /* @__PURE__ */ new Map();
		for (let n of this.renderRoot.querySelectorAll(".items > [data-war-row]")) {
			if (t.size >= this.transitionMaxItems) break;
			let r = n.getBoundingClientRect();
			r.bottom >= e.top && r.top <= e.bottom + 4e3 && t.set(n, r);
		}
		this.flipFirst = t;
	}
	flipEnabled() {
		return this.transition !== "none" && this.transitionDuration > 0 && !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	}
	playFlip() {
		let e = this.flipFirst;
		this.flipFirst = void 0;
		for (let e of this.flipRuns.splice(0)) e.cancel();
		if (!e?.size) return;
		let t = [];
		for (let [n, r] of e) {
			if (!(n instanceof HTMLElement) || typeof n.animate != "function") continue;
			let e = n.getBoundingClientRect(), i = this.transition === "fade" ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translate(${r.left - e.left}px, ${r.top - e.top}px)` }, { transform: "none" }];
			t.push(n.animate(i, {
				duration: this.transitionDuration,
				easing: this.transitionEasing
			}));
		}
		t.length && (this.flipRuns = t, this.onTransitionStart?.(), this.emit("transition-start", {}), Promise.allSettled(t.map((e) => e.finished)).then(() => {
			this.flipRuns === t && (this.flipRuns = [], this.onTransitionEnd?.(), this.emit("transition-end", {}));
		}));
	}
	updated() {
		this.restoreLayoutFocus(), this.flipFirst && this.playFlip(), this.toggleAttribute("data-custom-layout", l.customLayouts.has(this.layout)), l.customLayouts.has(this.layout) && this.placeCustom(), (this.stickyHeader || this.stickyFooter) && this.warnShortContainer();
		let e = this.renderedKeys.splice(0);
		if (e.length && this.onRowsRendered?.(e), this.runHooks(!1), this.a11yRole && s.syncRoles?.(this), this.a11y && (s.syncNames?.(this), s.syncFocus?.(this), s.syncNav?.(this), s.syncAnnouncer?.(this), s.syncRing?.(this), s.syncRestore?.(this), s.syncAction?.(this), s.syncPosition?.(this), s.syncMotion?.(this), s.syncForced?.(this), s.syncTarget?.(this), s.syncHelp?.(this)), s.syncTheme?.(this), s.syncDensity?.(this), this.theme && s.syncTokens?.(this), s.syncStates?.(this), s.syncMotion2?.(this), s.syncParts?.(this), s.syncConditional?.(this), s.syncUnstyled?.(this), s.syncScope?.(this), this.stateOptions && (s.syncState?.(this), s.syncClipboard?.(this), s.syncDeepLink?.(this), s.syncBus?.(this), s.syncShareLink?.(this)), this.indexBar && s.syncIndex?.(this), (this.hasAttribute("dir") || this.locale) && s.syncDir?.(this), this.formatting?.relativeRefreshInterval !== void 0 && s.syncRelative?.(this), this.selectionOptions && s.syncSelection?.(this), this.keyboardNavigation?.enabled && s.syncKeyboard?.(this), this.scrollRestoration?.enabled && s.syncScrollRestore?.(this), this.paging && (s.syncPagingState?.(this), s.syncPaging?.(this), s.syncLoadMore?.(this), s.syncCursor?.(this), s.syncBidi?.(this)), this.groupDataSource && s.syncLazyGroups?.(this), (this.groupBy || this.groupsSeen) && (this.notifyGroups(), s.syncSearchGroups?.(this)), this.stickyGroupHeaders && s.watchPinnedGroup?.(this), this.observeMedia(), this.virtual) for (let e of this.virtualKeys) this.measureItem(e);
	}
	observeMedia() {
		if (this.mediaLazy && typeof IntersectionObserver < "u") {
			this.mediaObserverMargin !== this.mediaRootMargin && (this.mediaObserver?.disconnect(), this.mediaObserver = void 0), this.mediaObserver ??= new IntersectionObserver((e) => {
				let t = !1;
				for (let n of e) {
					if (!n.isIntersecting) continue;
					let e = n.target;
					this.mediaObserver?.unobserve(e);
					let r = e.dataset.src ?? "";
					this.mediaLoaded.add(r);
					for (let [e, t] of this.keyed) p(t[this.mediaField ?? ""]) === r && this.rowCache.delete(e);
					t = !0;
				}
				t && this.requestUpdate();
			}, { rootMargin: this.mediaRootMargin }), this.mediaObserverMargin = this.mediaRootMargin;
			for (let e of this.renderRoot.querySelectorAll(".media img[data-src]:not([src])")) this.mediaObserver.observe(e);
		}
	}
	callHook(e, t) {
		try {
			e?.(t);
		} catch (e) {
			console.error("WarDataView hook threw", e);
		}
	}
	runHooks(e) {
		if (!this.itemRendered && !this.itemUpdated && !this.itemRemoved && !this.viewRendered && !this.hooked.size) return;
		let t = new Map(this.visible().map(([e, t]) => [String(e), [e, t]])), n = /* @__PURE__ */ new Map();
		if (!e) for (let e of this.renderRoot.querySelectorAll("[data-war-row][data-key]")) {
			let r = e.dataset.key, i = t.get(r);
			i && n.set(r, {
				element: e,
				item: i[1],
				key: i[0]
			});
		}
		let r = [];
		for (let [e, t] of this.hooked) {
			let r = n.get(e);
			r && r.element === t.element || this.callHook(this.itemRemoved, t);
		}
		for (let [e, t] of n) {
			let n = this.hooked.get(e);
			!n || n.element !== t.element ? (this.callHook(this.itemRendered, t), r.push(t)) : n.item !== t.item && (this.callHook(this.itemUpdated, t), r.push(t));
		}
		if (this.hooked = n, r.length) try {
			this.viewRendered?.(r);
		} catch (e) {
			console.error("WarDataView viewRendered threw", e);
		}
	}
	sizeOf(e) {
		return this.itemSizes.get(e) ?? Math.max(1, this.estimatedItemSize || 48);
	}
	computeWindow(e) {
		let t = this.scrollTop, n = this.clientHeight || 600, r = this.virtualization?.enabled ? s.engineWindow?.(this, e.length, t, n) : void 0;
		if (r) return this.virtualWindow = r, this.virtualTotal = e.length, this.virtualKeys = e.slice(r.start, r.end).map(([e]) => e), e.slice(r.start, r.end);
		let i = 0, a = -1, o = e.length, c = 0;
		for (let r = 0; r < e.length; r++) {
			let s = this.sizeOf(e[r][0]);
			if (a === -1 && i + s > t && (a = r, c = i), i >= t + n) {
				o = r;
				break;
			}
			i += s;
		}
		a === -1 && (a = Math.max(0, e.length - 1));
		let l = Math.max(0, a - 4), u = Math.min(e.length, o + 4);
		for (let t = l; t < a; t++) c -= this.sizeOf(e[t][0]);
		let d = 0;
		for (let t = u; t < e.length; t++) d += this.sizeOf(e[t][0]);
		return this.virtualWindow = {
			start: l,
			end: u,
			before: c,
			after: d
		}, this.virtualTotal = e.length, this.virtualKeys = e.slice(l, u).map(([e]) => e), e.slice(l, u);
	}
	measureItem(e) {
		let t = this.renderRoot.querySelector(`[data-war-row][data-key="${String(e)}"]`);
		if (!t) return;
		let n = Math.round(t.getBoundingClientRect().height || t.offsetHeight);
		if (n > 0 && Math.abs(n - this.sizeOf(e)) > 1) {
			let t = [...this.keyed.keys()].indexOf(e), r = n - this.sizeOf(e);
			this.itemSizes.set(e, n), t >= 0 && t < this.virtualWindow.start + 4 && this.scrollTop > 0 && (this.scrollTop += r), this.itemSizeChange?.({
				key: e,
				size: n
			}), this.emit("item-size-change", {
				key: e,
				size: n
			}), this.requestUpdate();
		}
		return n;
	}
	scrollToItem(e) {
		let t = this.visible(), n = Math.max(0, Math.min(t.length - 1, Math.trunc(e))), r = 0;
		for (let e = 0; e < n; e++) r += this.sizeOf(t[e][0]);
		this.scrollTop = r, this.requestUpdate();
	}
	get localGroups() {
		let e = this.groupTree();
		return e ? s.flattenGroups?.(e, (e) => this.toggleLocalGroup(e), (e) => !!s.isGroupCollapsed?.(this, e), this.groupOptions) ?? [] : [];
	}
	groupTree() {
		return !this.groupBy || this.grouped || !s.groupTreeFor ? null : s.groupTreeFor(this, this.visible(), {
			...this.groupOptions,
			groupBy: this.groupBy,
			groupHeaderLabel: this.groupHeaderLabel,
			groupKeyEquals: this.groupKeyEquals,
			maxGroupDepth: this.maxGroupDepth
		});
	}
	getGroups() {
		let e = this.groupTree();
		return e ? s.listGroups?.(e) ?? [] : [];
	}
	notifyGroups() {
		let e = this.getGroups(), t = s.groupsSignature?.(e) ?? "";
		t !== this.groupsSeen && (this.groupsSeen = t, this.emit("groups-change", { groups: e }), e.some((e) => e.aggregates) && this.emit("aggregates-change", { aggregates: Object.fromEntries(e.map((e) => [e.key, e.aggregates ?? {}])) }));
	}
	setGroups(e, t, n, r) {
		let i = e?.map((e) => s.groupKeyOf?.(e));
		s.setGroupsExpanded?.(this, this.getGroups().filter((e) => i ? i.includes(e.key) : r == null || e.level === r), t, n);
	}
	toggleLocalGroup(e) {
		let t = this.getGroups().find((t) => t.key === e);
		t && this.setGroups([t.keyPath], "toggle", "user");
	}
	expandGroup(e) {
		this.setGroups([e], !0, "api");
	}
	collapseGroup(e) {
		this.setGroups([e], !1, "api");
	}
	openDetail(e) {
		s.setDetailOpen?.(this, e, !0, "api");
	}
	closeDetail(e) {
		s.setDetailOpen?.(this, e, !1, "api");
	}
	expandItem(e) {
		s.setItemExpanded?.(this, [e], !0, "api");
	}
	collapseItem(e) {
		s.setItemExpanded?.(this, [e], !1, "api");
	}
	reloadChildren(e) {
		s.reloadChildren?.(this, e);
	}
	expandToItem(e) {
		s.expandToItem?.(this, e);
	}
	visibleKeys() {
		return this.visible().map(([e]) => e);
	}
	selectGroup(e) {
		s.selectGroup?.(this, e);
	}
	deselectGroup(e) {
		s.deselectGroup?.(this, e);
	}
	getSelection() {
		return s.getSelection?.(this);
	}
	getPageInfo() {
		return s.getPageInfo?.(this);
	}
	scrollToItemKey(e, t) {
		return s.scrollToItemKey?.(this, e, t) ?? Promise.resolve();
	}
	getScrollState() {
		return s.getScrollState?.(this);
	}
	restoreScrollState(e) {
		return s.restoreScrollState?.(this, e) ?? !1;
	}
	remeasure() {
		s.remeasure?.(this);
	}
	measureVirtualItem(e, t) {
		return s.measureItemHeight?.(this, e, t) ?? 0;
	}
	getItemOffset(e) {
		return s.getItemOffset?.(this, e) ?? 0;
	}
	resetItemSizes(e = 0) {
		s.resetItemSizes?.(this, e);
	}
	getVisibleRange() {
		return s.getVisibleRange?.(this);
	}
	get hasMoreBefore() {
		return s.hasMoreBefore?.(this) ?? !1;
	}
	get hasMoreAfter() {
		return s.hasMoreAfter?.(this) ?? !1;
	}
	get unseenCount() {
		return s.unseenCount?.(this) ?? 0;
	}
	prefetch(e = 1, t = 0) {
		s.prefetchPages?.(this, e, t);
	}
	applyTransaction(e) {
		return s.applyTransaction?.(this, e) ?? {
			added: 0,
			updated: 0,
			removed: 0
		};
	}
	applySelection(e, t = {}, n = "pointer") {
		return s.applySelection?.(this, e, t, n) ?? !1;
	}
	beginEdit(e, t) {
		return s.beginEdit?.(this, e, t) ?? !1;
	}
	commitEdit() {
		let e = s.commitEdit?.(this) ?? !1;
		return {
			ok: e,
			errors: e ? [] : s.editErrors?.(this) ?? []
		};
	}
	getChanges() {
		return s.getChanges?.(this) ?? [];
	}
	isDirty(e) {
		return s.isDirty?.(this, e) ?? !1;
	}
	validate() {
		return s.validateEdit?.(this) ?? Promise.resolve([]);
	}
	focusItem(e) {
		return s.focusItem?.(this, e) ?? !1;
	}
	getState(e) {
		return s.getState?.(this, e) ?? { v: 1 };
	}
	setState(e, t) {
		return s.setState?.(this, e, t) ?? [];
	}
	clearPersistedState() {
		return s.clearPersistedState?.(this) ?? Promise.resolve();
	}
	exportData(e) {
		return s.exportData?.(this, e);
	}
	exportDataAsync(e) {
		return s.exportDataAsync?.(this, e) ?? Promise.resolve(void 0);
	}
	getExportRowCount(e) {
		return s.getExportRowCount?.(this, e) ?? 0;
	}
	copySelection(e) {
		return s.copySelection?.(this, e) ?? Promise.resolve(void 0);
	}
	getItemLink(e) {
		return s.getItemLink?.(this, e) ?? "";
	}
	revealItem(e, t) {
		return s.revealItem?.(this, e, t) ?? Promise.resolve(!1);
	}
	saveView(e) {
		return s.saveView?.(this, e);
	}
	applyView(e) {
		return s.applyView?.(this, e) ?? !1;
	}
	deleteView(e) {
		return s.deleteView?.(this, e) ?? !1;
	}
	listViews() {
		return s.listViews?.(this) ?? [];
	}
	getShareLink(e) {
		return s.getShareLink?.(this, e) ?? Promise.resolve("");
	}
	applyShareLink(e, t) {
		return s.applyShareLink?.(this, e, t) ?? Promise.resolve(!1);
	}
	print(e) {
		s.printView?.(this, e);
	}
	adoptStyles(e) {
		return s.adoptStyles?.(this, e) ?? 0;
	}
	mountOverlay(e) {
		return s.portalTarget?.(this, e) ?? e;
	}
	setTheme(e, t) {
		s.setTheme?.(this, e, t);
	}
	setDensity(e) {
		s.setDensity?.(this, e);
	}
	getRowProps(e, t) {
		return s.getRowProps?.(this, e, t) ?? {};
	}
	getCellProps(e, t) {
		return s.getCellProps?.(this, e, t) ?? {};
	}
	getHeaderProps(e, t) {
		return s.getHeaderProps?.(this, e, t) ?? {};
	}
	auditLayers() {
		return s.auditLayers?.(this) ?? {
			styles: 0,
			unlayered: 0,
			important: 0
		};
	}
	refreshStyles() {
		s.refreshStyles?.(this);
	}
	getResolvedTheme() {
		return s.resolveTheme?.(this) ?? "light";
	}
	getTokenValue(e) {
		return s.getTokenValue?.(this, e) ?? "";
	}
	getMessage(e, t) {
		return s.getMessage?.(this, e, t) ?? e;
	}
	setLocale(e) {
		return s.setLocale?.(this, e) ?? Promise.resolve(e);
	}
	get resolvedLocale() {
		return s.getResolvedLocale?.(this) ?? "en-US";
	}
	formatMessage(e, t) {
		return s.formatMessage?.(e, t, this.resolvedLocale) ?? e;
	}
	cellValue(e, t) {
		return this.a11y && this.a11y.bidiIsolation !== !1 && s.bidiCell ? s.bidiCell(this, e, t) : t.format ? s.formatValue?.(this, e, t) ?? p(e[t.field]) : p(e[t.field]);
	}
	get resolvedDir() {
		return s.resolveDir?.(this) ?? "ltr";
	}
	parseValue(e, t, n) {
		return s.parseValue?.(this, e, t, n) ?? {
			ok: !1,
			error: "format.parseNumber"
		};
	}
	getMessageKeys() {
		return s.getMessageKeys?.() ?? [];
	}
	openShortcutHelp() {
		s.openShortcutHelp?.(this);
	}
	getActiveItem() {
		return s.getActiveItem?.(this);
	}
	announce(e, t = "polite") {
		s.announce?.(this, e, t);
	}
	getColumnCount() {
		return s.getColumnCount?.(this) ?? 1;
	}
	getA11yIssues() {
		return s.auditNames?.(this) ?? [];
	}
	getResolvedRole() {
		return s.resolveRole?.(this) ?? "grid";
	}
	moveItem(e, t) {
		return s.moveItem?.(this, e, t) ?? !1;
	}
	retrySave(e) {
		return s.retrySave?.(this, e) ?? !1;
	}
	itemState(e) {
		return s.itemState?.(this, e) ?? "idle";
	}
	undo() {
		return s.undo?.(this) ?? !1;
	}
	redo() {
		return s.redo?.(this) ?? !1;
	}
	get canUndo() {
		return s.canUndo?.(this) ?? !1;
	}
	get canRedo() {
		return s.canRedo?.(this) ?? !1;
	}
	clearHistory() {
		s.clearHistory?.(this);
	}
	saveChanges() {
		return s.saveChanges?.(this) ?? Promise.resolve(!1);
	}
	cancelChanges() {
		s.cancelChanges?.(this);
	}
	getChangeSet() {
		return s.getChangeSet?.(this);
	}
	deleteItems(e) {
		return s.deleteItems?.(this, e) ?? !1;
	}
	addItem(e) {
		return s.addItem?.(this, e) ?? null;
	}
	cancelEdit() {
		return s.cancelEdit?.(this) ?? !1;
	}
	selectKeys(e) {
		return s.selectKeys?.(this, e) ?? 0;
	}
	deselectKeys(e) {
		return s.deselectKeys?.(this, e) ?? 0;
	}
	selectWhere(e, t) {
		return s.selectWhere?.(this, e, t) ?? 0;
	}
	invertSelection(e) {
		return s.invertSelection?.(this, e) ?? !1;
	}
	scrollToSelectedKey(e) {
		return s.scrollToSelectedKey?.(this, e) ?? Promise.resolve(!1);
	}
	batchSelection(e) {
		return s.batchSelection?.(this, e) ?? !1;
	}
	get selectAllState() {
		return s.selectAllState?.(this) ?? "none";
	}
	toggleSelectAll() {
		return s.toggleSelectAll?.(this) ?? !1;
	}
	selectAll() {
		return s.selectAll?.(this) ?? !1;
	}
	clearSelection() {
		return s.clearSelection?.(this) ?? !1;
	}
	selectEntireDataset() {
		s.selectEntireDataset?.(this);
	}
	getSelectionModel() {
		return s.getSelectionModel?.(this);
	}
	isSelected(e) {
		return s.isSelected?.(this, e) ?? !1;
	}
	get anchorKey() {
		return s.anchorKeyOf?.(this);
	}
	set anchorKey(e) {
		s.setAnchorKey?.(this, e);
	}
	focusIndex(e) {
		return s.focusIndex?.(this, e) ?? Promise.resolve();
	}
	retryBatch() {
		s.runRetry?.(this);
	}
	loadNextCursor() {
		s.loadNextCursor?.(this);
	}
	loadMore() {
		s.loadMore?.(this);
	}
	get hasMore() {
		return s.hasMore?.(this) ?? !1;
	}
	refreshPage() {
		s.refreshPaging?.(this);
	}
	setPagerContainerWidth(e) {
		s.setPagerContainerWidth?.(this, e);
	}
	setPageSize(e) {
		s.setPageSize?.(this, e);
	}
	goToPagerPage(e) {
		s.goToPagerPage?.(this, e, "api");
	}
	scrollToGroup(e) {
		s.scrollToGroupVirtual?.(this, e);
	}
	scrollToGroupItem(e) {
		s.scrollToItemVirtual?.(this, e);
	}
	groupWindow(e, t) {
		return s.virtualGroupWindow?.(this, e, t);
	}
	refreshGroup(e) {
		s.refreshGroup?.(this, e);
	}
	refreshGroups() {
		s.refreshGroups?.(this);
	}
	getLazyGroups() {
		return s.lazyGroupsOf?.(this) ?? [];
	}
	expandLazyGroup(e) {
		s.expandLazyGroup?.(this, e);
	}
	collapseLazyGroup(e) {
		s.collapseLazyGroup?.(this, e);
	}
	loadMoreGroup(e) {
		s.loadMoreGroup?.(this, e);
	}
	exportGroupedView(e) {
		return s.exportGroupedView?.(this, e) ?? "";
	}
	getViewState() {
		return s.getViewState?.(this);
	}
	setViewState(e) {
		s.setViewState?.(this, e);
	}
	clearPersistedExpansion() {
		s.clearPersistedExpansion?.(this);
	}
	expandAll(e) {
		this.setGroups(void 0, !0, "api", e);
	}
	collapseAll(e) {
		this.setGroups(void 0, !1, "api", e);
	}
	localGroupsTemplate() {
		return this.renderFeature("localGroups");
	}
	separatorResult(e, r, i) {
		let a = this.separatorTemplate;
		if (!a || !this.showSeparators || !e) return n;
		let o = {
			prev: e,
			next: r,
			index: i
		}, s;
		try {
			s = a(o);
		} catch (e) {
			return m() && console.warn("WarDataView separatorTemplate threw", e), n;
		}
		return s == null || s === n ? n : t`<div role="separator" part="separator">${s}</div>`;
	}
	rowTemplate(e, r, i, a) {
		return t`${this.separatorResult(a, r, i)}${this.rowBody(e, r, i)}${this.detail ? s.renderDetail?.(this, e, r) : n}`;
	}
	static reservedStyles = /^(position|inset|inset-.*|top|left|right|bottom|transform|translate|width|height|z-index)$/;
	itemClasses(e, t, n) {
		let r = {
			selected: this.selectedKeys.includes(t),
			focused: this.focusedKey === t,
			index: n
		}, i = /* @__PURE__ */ new Set();
		try {
			let t = this.itemClass?.(e, r), n = (e) => {
				if (typeof e == "string") for (let t of e.split(/\s+/)) t && i.add(t);
			};
			if (typeof t == "string") n(t);
			else if (Array.isArray(t)) t.forEach(n);
			else if (t && typeof t == "object") for (let [e, r] of Object.entries(t)) r && n(e);
		} catch (e) {
			m() && console.warn("WarDataView itemClass threw", e);
		}
		return r.selected && i.add("selected"), r.focused && i.add("focused"), i.size ? [...i].join(" ") : void 0;
	}
	itemStyles(e, t, n) {
		let r = {};
		if (!this.itemStyle) return r;
		try {
			let i = this.itemStyle(e, {
				selected: this.selectedKeys.includes(t),
				focused: this.focusedKey === t,
				index: n
			});
			if (i && typeof i == "object") for (let [e, t] of Object.entries(i)) typeof t != "string" && typeof t != "number" || l.reservedStyles.test(e.toLowerCase()) || (r[e] = String(t));
		} catch (e) {
			m() && console.warn("WarDataView itemStyle threw", e);
		}
		return r;
	}
	selectItem(e) {
		this.selectionMode === "none" || this.selectedKeys.includes(e) || this.setSelection(this.selectionMode === "single" ? [e] : [...this.selectedKeys, e]);
	}
	toggleSelection(e) {
		this.selectionMode !== "none" && (this.selectedKeys.includes(e) ? this.setSelection(this.selectedKeys.filter((t) => t !== e)) : this.selectItem(e));
	}
	setSelection(e) {
		this.selectedKeys = e, this.emit("selection-change", { keys: e });
	}
	removeWithFocus(e) {
		let t = this.visible().map(([e]) => e), n = t.indexOf(e), r = t[n + 1] ?? t[n - 1], i = !!this.shadowRoot?.activeElement;
		Promise.resolve(this.removeItems(e)).then(async () => {
			await this.updateComplete, i && (r === void 0 ? this.renderRoot.querySelector("[part=\"empty\"]") : this.renderRoot.querySelector(`[data-war-row][data-key="${String(r)}"]`))?.focus();
		});
	}
	rowBody(e, r, a) {
		let o = this.treeData ? s.treeRowAttributes?.(this, e) : void 0;
		return t`<div
      role="row"
      tabindex=${this.selectionOptions ? s.rowTabindex?.(this, e) ?? "0" : "0"}
      aria-busy=${i(this.pending.has(e) || s.itemState?.(this, e) === "pending" ? "true" : void 0)}
      aria-level=${i(o?.level)}
      aria-expanded=${i(o?.expanded)}
      data-tree-indent=${i(o?.indent)}
      aria-setsize=${i(o?.size ?? (this.virtual ? this.virtualTotal : void 0))}
      aria-posinset=${i(o?.position ?? (this.virtual ? a + 1 : void 0))}
      class=${i(this.itemClasses(r, e, a))}
      style=${c(this.itemStyles(r, e, a))}
      data-war-row
      data-key=${String(e)}
      aria-keyshortcuts=${i(this.editing ? s.editShortcut?.(this) : void 0)}
      aria-label=${i(this.rowLabel(r))}
      aria-selected=${String(s.isSelected ? s.isSelected(this, e) : this.selectedKeys.includes(e))}
      @click=${(t) => {
			this.editing && s.editClick?.(this, e, t), this.selectionOptions && s.onRowClick?.(this, e, r, t), this.onItemClick?.(r, e), this.emit("item-click", {
				item: r,
				key: e
			});
		}}
      @contextmenu=${(t) => {
			this.selectionOptions && s.onRowContextMenu?.(this, e, t);
		}}
      @dblclick=${(t) => {
			this.editing && s.editDblClick?.(this, e, t), this.selectionOptions && s.onRowDoubleClick?.(this, e, r);
		}}
      @focusin=${() => {
			this.focusedKey = e, this.selectionOptions && s.onRowFocus?.(this, e);
		}}
      @keydown=${(t) => {
			if (!(this.editing && s.editKeydown?.(this, t, e)) && !(this.selectionOptions && s.selectionKeydown?.(this, t, e))) {
				if (!(t.target instanceof HTMLElement && t.target !== t.currentTarget && /^(INPUT|TEXTAREA|SELECT)$/.test(t.target.tagName)) && (t.key === "ArrowDown" || t.key === "ArrowUp" || t.key === "Home" || t.key === "End" || [
					"strip",
					"grid",
					"masonry"
				].includes(this.layout) && (t.key === "ArrowLeft" || t.key === "ArrowRight"))) {
					if (t.preventDefault(), this.virtual) {
						let n = this.visible().map(([e]) => e), r = n.indexOf(e), i = t.key === "ArrowDown" || t.key === "ArrowRight" ? 1 : -1, a = t.key === "Home" ? 0 : t.key === "End" ? n.length - 1 : r + i, o = n[Math.max(0, Math.min(n.length - 1, a))];
						if (o === void 0) return;
						let s = () => this.renderRoot.querySelector(`[data-war-row][data-key="${String(o)}"]`)?.focus();
						this.virtualKeys.includes(o) ? s() : (this.scrollToItem(n.indexOf(o)), this.updateComplete.then(s));
						return;
					}
					let n = this.renderRoot.querySelectorAll("[data-war-row][tabindex]"), r = t.key === "Home" ? 0 : t.key === "End" ? n.length - 1 : a + (t.key === "ArrowDown" || t.key === "ArrowRight" && !this.isRtl() || t.key === "ArrowLeft" && this.isRtl() ? 1 : -1);
					n[Math.max(0, Math.min(n.length - 1, r))]?.focus();
				}
				if (t.key === " " || t.key === "Enter") {
					if (t.preventDefault(), this.selectionOptions) {
						if (t.key === "Enter" && s.onRowEnter?.(this, e, r)) return;
						s.applySelection?.(this, e, t, "keyboard");
					} else this.toggleSelection(e);
				}
			}
		}}
    >
      ${this.editing ? t`${s.renderEditor?.(this, e)}${s.renderDirty?.(this, e)}` : n}${this.reorderable ? s.renderReorderHandle?.(this, e, r) : n}${this.selectionOptions ? t`${s.renderSelectionCheckbox?.(this, e)}${s.renderItemLink?.(this, e, r)}` : n}${this.layout === "table" && this.rowColumns.length && !this.isStacked() ? this.rowContent(e, r, a) : t`<div
              role="gridcell"
              aria-colspan=${this.columns.length || 1}
              style=${c(o?.indent ? { "padding-inline-start": o.indent } : {})}
            >
              ${this.treeData || this.detail ? (s.renderRowPrefix ?? s.renderTreeToggle)?.(this, e, r) : n}${this.rowContent(e, r, a)}
            </div>`}
    </div>`;
	}
	render() {
		let e = this.visible(), i = this.virtual ? this.computeWindow(e) : e, a = this.state === "loading" || this.state === "refreshing", o = this.state === "loaded" || this.state === "refreshing" || this.state === "error" && (this.keepDataOnError || this.errorMode === "inline");
		return t`${this.toolbarTemplate("top")}${s.renderPager?.(this, "top")}${s.renderSelectionBar?.(this)}${this.editing ? t`${s.renderEditorForm?.(this)}${s.renderDeleteDialog?.(this)}` : n}${this.layoutSwitcherTemplate()}${this.searchTemplate()}${this.presetsTemplate()}${this.facetPanel()}${s.renderGroupPanel?.(this)}${s.renderIndexBar?.(this)}${this.chipsTemplate()}${this.sortTemplate()}${this.slotWrapper("Header", this.slots?.header ?? this.headerTemplate)}
      <div
        role="grid"
        data-war-container
        aria-label="Data view"
        aria-rowcount=${this.itemCount + +!!this.columns.length}
        aria-colcount=${this.layout === "table" && this.rowColumns.length ? this.shownColumns().length : this.columns.length || 1}
        aria-busy=${String(a)}
      >
        ${this.layout === "table" && this.rowColumns.length && this.showRowHeader && !this.isStacked() ? t`<div role="row">${this.shownColumns().map((e) => t`<div role="columnheader" data-field=${e.field} data-align=${e.align ?? "start"}>${e.header ?? e.field}</div>`)}</div>` : n}
        ${this.columns.length ? t`<div role="row">${this.columns.map((e) => t`<div role="columnheader" data-field=${e.field}>${e.label ?? e.field}</div>`)}</div>` : n}
        ${this.state === "loading" && this.loadingShown ? this.loadingResult() : n}
        ${this.state === "refreshing" ? t`<div aria-hidden="true">${this.safeTemplate(this.refreshIndicator)}</div>` : n}
        ${this.attempt > 1 ? t`<div role="status">Retrying, attempt ${this.attempt} of ${Math.max(1, this.retryPolicy.maxAttempts)}</div>` : n}
        ${this.showEmpty ? this.emptyTemplateResult() : n}
        ${this.state === "error" && this.failure ? t`<div
                role=${this.rows.length ? "status" : "alert"}
                part="error"
                data-partial=${String(this.rows.length > 0)}
              >
                ${this.errorTemplate ? this.safeTemplate(() => this.errorTemplate(this.failure, () => {
			this.retry();
		}, this.errorContext())) : t`${this.failure.message}<button
                          @click=${() => {
			this.retry();
		}}
                        >
                          Retry
                        </button>`}
              </div>` : n}
        ${o && this.grouped ? this.groupRows() : o ? t`<div
                  class="items"
                  part="items"
                  role="presentation"
                  style=${c(this.virtual ? {
			"padding-block-start": `${this.virtualWindow.before}px`,
			"padding-block-end": `${this.virtualWindow.after}px`
		} : {})}
                  @scroll=${this.layout === "strip" ? () => this.stripScrolled() : n}
                >
                  ${this.groupBy && !this.grouped ? this.localGroupsTemplate() : r(i, ([e]) => e, ([e, t], n) => this.rowTemplate(e, t, n + (this.virtual ? this.virtualWindow.start : 0), i[n - 1]?.[1]))}
                </div>` : n}
      </div>
      ${this.layout === "strip" && this.showStripControls && !(this.stripAtStart && this.stripAtEnd) ? t`<div
              role="region"
              aria-label="Strip controls"
              part="strip-controls"
            >
              <button
                type="button"
                aria-label="Previous"
                ?disabled=${this.stripAtStart}
                @click=${() => this.stripPage(-1)}
              >
                Previous
              </button>
              <button
                type="button"
                aria-label="Next"
                ?disabled=${this.stripAtEnd}
                @click=${() => this.stripPage(1)}
              >
                Next
              </button>
            </div>` : n}
      ${this.slotWrapper("Footer", this.slots?.footer ?? this.footerTemplate)}
      ${s.renderPager?.(this, "bottom")}${s.renderStates?.(this)}${this.toolbarTemplate("bottom")}
      <div role="status" aria-live="polite">${this.announcement}</div>`;
	}
};
l("data-view", _);
function v(e) {
	return typeof e == "string" || typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : "";
}
export { _ as t };
