import type { WarEmptyState } from './war-empty-state.js';
import type { WarEmptyStateMessageKey } from './empty-state-messages.js';
import type { WarEmptyStateContent, WarEmptyStateEventName, WarEmptyStatePerf, WarEmptyStateProducer } from './reliability.js';
import type { WarEmptyStatePreset, WarEmptyStateDataState, WarEmptyStateBinding, WarEmptyStateActionDetail } from './empty-state-types.js';

/** Private and protected members of WarEmptyState used by the split modules. */
export interface EmptyStateInternals {
  connectionOnline: boolean;
  showSkeleton: boolean;
  loadingTimer: (() => void) | undefined;
  dismissed: boolean;
  remaining: number;
  undoActive: boolean;
  mediaOpen: boolean;
  retryTimer: (() => void) | undefined;
  undoTimer: (() => void) | undefined;
  boundData: WarEmptyStateBinding<unknown> | undefined;
  shown: boolean;
  registryVersion: number;
  presetsByContext: Map<string, WarEmptyStatePreset>;
  bindingTarget: Element | null;
  visible: boolean;
  tooltipOpen: boolean;
  selectedSuggestion: string;
  tooltipHovered: boolean;
  tooltipFocused: boolean;
  syncObserver: MutationObserver | undefined;
  referenceObserver: MutationObserver | undefined;
  missingNameReported: boolean;
  focusBeforeUpdate: Element | null;
  focusedControl: Element | null;
  outsideFocus: HTMLElement | null;
  announcementTimer: number | undefined;
  snapshot: { title: string; message: string; illustration: string; actions: string; } | undefined;
  summary: string;
  committedAnnouncement: string;
  syncAccessibility: () => void;
  captureFocus: (event: FocusEvent) => void;
  releaseFocus: (event: FocusEvent) => void;
  handleKey: (event: KeyboardEvent) => void;
  restoreFocus(old: Element | null): void;
  renderedLocale: string | undefined;
  latestPerf: WarEmptyStatePerf | undefined;
  updateStarted: number | undefined;
  readyArt: boolean;
  compact: boolean;
  stopVisibility: (() => void) | undefined;
  stopResize: (() => void) | undefined;
  pendingContent: WarEmptyStateContent;
  paused: boolean;
  feedAnimations: Map<Element, Animation>;
  producer: WarEmptyStateProducer | undefined;
  recovery: AbortController | undefined;
  producerFailed: boolean;
  recordedEvents: WarEmptyStateEventName[];
  tutorialStatus: "closed" | "loading" | "open" | "failed";
  tutorialGeneration: number;
  renderTutorial: ((src: string, label: string) => import("lit").TemplateResult<1>) | undefined;
  openTutorial: () => Promise<void>;
  hadFocus: boolean;
  clearFeedAnimations(): void;
  recordEvent(event: WarEmptyStateEventName): void;
  onFocusIn: () => void;
  onFocusOut: (event: FocusEvent) => void;
  connectVisibility(): void;
  connectResize(): void;
  readConnection: () => void;
  readonly resolvedOnline: boolean;
  updateSkeleton(): void;
  saveDismissal(dismissed: boolean): void;
  persistedFor: string | undefined;
  syncDismissal(): void;
  startActionTimers(): void;
  onDrop: (event: DragEvent) => void;
  importFiles(files: FileList | null | undefined): void;
  onBinding: (event: Event) => void;
  bindTarget(): void;
  readonly dataState: WarEmptyStateDataState | undefined;
  readonly canRender: boolean;
  updated(changed: Map<PropertyKey, unknown>): void;
  willUpdate(changed: Map<PropertyKey, unknown>): void;
  action(action: WarEmptyStateActionDetail['action'], source: WarEmptyStateActionDetail['source'], extra?: Pick<WarEmptyStateActionDetail, 'value' | 'files'>): void;
  onSlotClick: (event: MouseEvent) => void;
  safeUrl(input: unknown): string;
  readonly activeLocale: string;
  readonly messageDirection: 'ltr' | 'rtl';
  readonly numberOptions: Intl.NumberFormatOptions;
  message(key: WarEmptyStateMessageKey, values?: Readonly<Record<string, string | number>>): string;
  readonly formattedMetric: string;
  isolate(value: string): string | import("lit").TemplateResult<1>;
  readonly formattedDate: string;
  renderGuidance(): import("lit").TemplateResult<1>;
  render(): import("lit").TemplateResult<1>;
  renderView(): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarEmptyState as the split modules see it: public members plus EmptyStateInternals. */
export type EmptyStateHost = Pick<WarEmptyState, keyof WarEmptyState> & EmptyStateInternals;

/** Gives the split modules typed access to the element's private members. */
export function getEmptyStateHost(element: WarEmptyState): EmptyStateHost {
  return element as unknown as EmptyStateHost;
}
