import type { WarSearchBox } from './war-search-box.js';
import { nothing, type PropertyValues } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { QueryHistory, RecentStore } from './history.js';
import type { BuilderView, WarSearchBoxCondition } from './builder.js';
import { ScanDetector, type WarSearchBoxDateRange } from './extras.js';
import type { Suggestion } from './suggest.js';
import type { WarSearchBoxRecognizer, SearchSource, Entry } from './search-box-types.js';

/** Private and protected members of WarSearchBox used by the split modules. */
export interface SearchBoxInternals {
  expanded: boolean;
  menuOpen: boolean;
  activeIndex: number;
  status: string;
  fetched: readonly Suggestion[] | undefined;
  fetching: boolean;
  fetchError: string;
  findState: { total: number; current: number; };
  filterCount: number | undefined;
  composing: boolean;
  focused: boolean;
  paused: boolean;
  listening: boolean;
  chain: readonly string[];
  builderOpen: boolean;
  builderRows: readonly WarSearchBoxCondition[];
  builderRender: ((view: BuilderView) => unknown) | "failed" | undefined;
  image: { file: File; url: string; } | undefined;
  pickedRange: WarSearchBoxDateRange | undefined;
  tip: { text: string; part: string; } | undefined;
  recognition: WarSearchBoxRecognizer | undefined;
  lastSearched: string | undefined;
  frozen: Entry[] | undefined;
  events: { type: string; detail: unknown; at: number; }[];
  shownLocale: string;
  timer: unknown;
  controller: AbortController | undefined;
  ranges: Range[];
  lastQuery: string;
  readonly input: HTMLInputElement | null;
  readonly recentStore: RecentStore | undefined;
  readonly savedStore: RecentStore | undefined;
  msg(key: string, values?: Parameters<LocalizeController['message']>[1]): string;
  setValue(value: string, notify: boolean, programmatic?: boolean): void;
  afterQueryChange(): void;
  runSearch(source: SearchSource): boolean;
  writeUrl(query: string, push: boolean): void;
  readUrl(): void;
  handlePop: () => void;
  readonly items: Suggestion[];
  readonly entries: Entry[];
  requestSuggestions(): void;
  setMenu(open: boolean): void;
  choose(entry: Entry): void;
  readonly ghost: string;
  findRoot(): Element | null;
  syncFind(): void;
  scrollToMatch(): void;
  stepFind(direction: 1 | -1): void;
  handleKey: (event: KeyboardEvent) => void;
  hasPopup(): boolean;
  atEnd(): boolean;
  stepHistory(direction: -1 | 1, event: KeyboardEvent): void;
  announceActive(): void;
  handleShortcut: (event: KeyboardEvent) => void;
  updated(changed: PropertyValues): void;
  syncStates(): void;
  syncTestIds(): void;
  toggleVoice(): void;
  closeVoice(): void;
  releaseImage(): void;
  toggleBuilder(): Promise<void>;
  renderExtras(): unknown[];
  showTip: (event: Event) => void;
  hideTip: () => void;
  tool(part: string, label: string, symbol: string, run: () => void, pressed?: boolean): import("lit").TemplateResult<1>;
  renderTools(): (symbol | import("lit").TemplateResult<1>)[];
  renderMeta(): import("lit").TemplateResult<1>[];
  renderRecovery(): typeof nothing | import("lit").TemplateResult<1>;
  removeFilter(filter: string): void;
  renderField(): import("lit").TemplateResult<1>;
  willUpdate(changed: PropertyValues): void;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
readonly internals: ElementInternals | undefined;
readonly scanner: ScanDetector;
readonly localize: LocalizeController;
readonly history: QueryHistory;
readonly answers: Map<string, readonly Suggestion[]>;
builderQuery: (rows: readonly WarSearchBoxCondition[]) => string;
feature<T>(name: string): T | undefined;
renderFeature(name: string, ...args: unknown[]): unknown;
emit<T = unknown>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
}

/** WarSearchBox as the split modules see it: public members plus SearchBoxInternals. */
export type SearchBoxHost = Pick<WarSearchBox, keyof WarSearchBox> & SearchBoxInternals;

/** Gives the split modules typed access to the element's private members. */
export function getSearchBoxHost(element: object): SearchBoxHost {
  return element as unknown as SearchBoxHost;
}
