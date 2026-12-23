import { LiveRegionController } from '../../controllers/live-region.js';
import type {
  WarTextAreaHistoryEntry,
  ActiveMentionMatch,
  WarTextAreaMentionItem,
  WarTextAreaMentionToken,
  WarTextAreaSnippetPlaceholder,
  WarTextAreaFindMatch,
  TypographyReplacement,
} from './text-area-editing-helpers.js';
import {
  type WarTextAreaHighlightInput,
  collectSyntaxHighlightSpans,
} from './text-area-presentation-helpers.js';
import type { WarTextAreaChangeSnapshot } from './text-area-a11y-helpers.js';
import type { WarTextAreaPerfTracker } from './text-area-reliability-core.js';
import type {
  WarTextAreaIncrementalUpdate,
  WarTextAreaEventLogEntry,
} from './text-area-reliability-helpers.js';

/** Private private runtime fields (timers, observers, caches, counters), as moved code sees them. */
export interface WarTextAreaRuntimeInternals {
  readonly internals: ElementInternals | undefined;
  readonly live: LiveRegionController;
  committedValue: string;
  lastWarChangeValue: string | undefined;
  pendingExternalValue: string | undefined;
  portalHost: HTMLElement | null;
  portalShadow: ShadowRoot | null;
  readonly portalInstanceId: number;
  isComposing: boolean;
  pendingInternalValue: string | undefined;
  isSpellcheckSet: boolean;
  isAutocorrectSet: boolean;
  isAutocapitalizeSet: boolean;
  isAutocompleteSet: boolean;
  historyEntries: WarTextAreaHistoryEntry[];
  historyIndex: number;
  activeMention: ActiveMentionMatch | undefined;
  mentionResults: WarTextAreaMentionItem[];
  mentionTokens: WarTextAreaMentionToken[];
  lastMentionQueryKey: string;
  activePlaceholders: WarTextAreaSnippetPlaceholder[];
  findMatches: WarTextAreaFindMatch[];
  isFindRegex: boolean;
  pendingTypographyRevert: TypographyReplacement | undefined;
  activeRecognition: { stop?: () => void; abort?: () => void } | undefined;
  pendingFocus: FocusOptions | undefined;
  savedSelection: { start: number; end: number } | undefined;
  lastReportedSelection: { start: number; end: number } | undefined;
  resizeObserver: ResizeObserver | undefined;
  asyncTimer: ReturnType<typeof setTimeout> | undefined;
  asyncController: AbortController | undefined;
  asyncRequestId: number;
  copyResetTimer: ReturnType<typeof setTimeout> | undefined;
  fullscreenReturnTarget: 'button' | 'textarea' | null;
  isRowsExplicitlySet: boolean;
  isAutoGrowExplicitlySet: boolean;
  isMaxRowsExplicitlySet: boolean;
  isWrapExplicitlySet: boolean;
  isReflectingDefaults: boolean;
  isLineNumbersExplicitlySet: boolean;
  isCopyButtonExplicitlySet: boolean;
  isTabBehaviorExplicitlySet: boolean;
  isShowCountExplicitlySet: boolean;
  isAttachableExplicitlySet: boolean;
  isFontFamilyExplicitlySet: boolean;
  isMaxLengthExplicitlySet: boolean;
  lastSmsKey: string;
  lastNoteKey: string;
  lastReviewKey: string;
  lastPreviewRenderKey: string;
  internalTranslations: Record<string, string>;
  inlineOriginalValue: string;
  isInlinePendingFocusTextarea: boolean;
  boundExternalForm: HTMLFormElement | null;
  syntaxCache:
    | {
        text: string;
        highlight: WarTextAreaHighlightInput;
        active: boolean;
        spans: ReturnType<typeof collectSyntaxHighlightSpans>['spans'];
      }
    | undefined;
  gutterMirror: HTMLElement | undefined;
  lastLimitState: 'ok' | 'near' | 'at' | 'over';
  lastAnnouncedError: string;
  lastAnnouncedWarning: string;
  lastNotifiedLocale: string | undefined;
  lastLoadedLocale: string | undefined;
  lastValidateKey: string;
  autosaveTimer: ReturnType<typeof setTimeout> | undefined;
  saveTimeInterval: ReturnType<typeof setInterval> | undefined;
  lastAnnouncedSaveKey: string;
  isDraftRestoreChecked: boolean;
  readonly createdObjectUrls: Set<string>;
  transformRequestId: number;
  lastResolvedMentionsKey: string;
  announceQueue: string[];
  announceTimer: ReturnType<typeof setTimeout> | undefined;
  tooltipShowTimer: ReturnType<typeof setTimeout> | undefined;
  tooltipHideTimer: ReturnType<typeof setTimeout> | undefined;
  isTooltipDismissed: boolean;
  isTooltipHovered: boolean;
  isLastInputMethodKeyboard: boolean;
  hasWarnedMissingLabel: boolean;
  changeBaseline: WarTextAreaChangeSnapshot | undefined;
  lastAnnouncedLineCount: number | undefined;
  lastFocusedPopupId:
    'emoji' | 'snippets' | 'find' | 'versions' | 'recent' | 'annotation' | null;
  motionMediaQuery: MediaQueryList | undefined;
  colorSchemeMediaQuery: MediaQueryList | undefined;
  themeMutationObserver: MutationObserver | undefined;
  dynamicStyleSheet: CSSStyleSheet | undefined;
  dynamicStyleElement: HTMLStyleElement | undefined;
  isDensityExplicitlySet: boolean;
  lastCspStyleText: string;
  perfTracker: WarTextAreaPerfTracker;
  renderStartTimeMs: number;
  layoutSyncFrameId: number | undefined;
  isLayoutSyncMicrotaskPending: boolean;
  layoutSyncPendingReasons: Set<'autogrow' | 'scroll' | 'gutter'>;
  unobserveSharedResize: (() => void) | undefined;
  unobserveSharedIntersection: (() => void) | undefined;
  containerWidthPx: number;
  containerHeightPx: number;
  isContainerHidden: boolean;
  lastReportedSizeKey: string;
  pendingIncrementalPatch: WarTextAreaIncrementalUpdate | undefined;
  incrementalAnimTimer: ReturnType<typeof setTimeout> | undefined;
  eventLogEntries: WarTextAreaEventLogEntry[];
  eventLogSeq: number;
  idCounter: number;
  lastGoodValue: string;
  lastGoodPreviewNode: Node | undefined;
  isDestroyedState: boolean;
  previouslyFocusedElement: HTMLElement | null;
  activePointerDrag:
    | {
        pointerId: number;
        startX: number;
        startY: number;
        startWidth: number;
        startHeight: number;
      }
    | undefined;
}
