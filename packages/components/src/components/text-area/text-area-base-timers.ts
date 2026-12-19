import type { WarTextAreaChangeSnapshot } from './text-area-a11y-helpers.js';
import { createPerfTracker, type WarTextAreaIncrementalUpdate, type WarTextAreaEventLogEntry } from './text-area-reliability-helpers.js';
import { TextAreaBaseState } from './text-area-base-state.js';

/** Observers, timers, drag state and per-instance caches shared by every part of the text area. */
export abstract class TextAreaBaseTimers extends TextAreaBaseState {
  private lastNotifiedLocale: string | undefined;

  private lastLoadedLocale: string | undefined;

  private lastValidateKey = '';

  private autosaveTimer: ReturnType<typeof setTimeout> | undefined;

  private saveTimeInterval: ReturnType<typeof setInterval> | undefined;

  private lastAnnouncedSaveKey = '';

  private isDraftRestoreChecked = false;

  private readonly createdObjectUrls = new Set<string>();

  private transformRequestId = 0;

  private lastResolvedMentionsKey = '';

  private lastRemoteAnnounceAt = 0;

  private announceQueue: string[] = [];

  private announceTimer: ReturnType<typeof setTimeout> | undefined;

  private tooltipShowTimer: ReturnType<typeof setTimeout> | undefined;

  private tooltipHideTimer: ReturnType<typeof setTimeout> | undefined;

  private isTooltipDismissed = false;

  private isTooltipHovered = false;

  private isLastInputMethodKeyboard = false;

  private hasWarnedMissingLabel = false;

  private changeBaseline: WarTextAreaChangeSnapshot | undefined;

  private lastAnnouncedLineCount: number | undefined;

  private lastFocusedPopupId: 'emoji' | 'snippets' | 'find' | 'versions' | 'recent' | 'annotation' | null = null;

  private motionMediaQuery: MediaQueryList | undefined;

  private colorSchemeMediaQuery: MediaQueryList | undefined;

  private themeMutationObserver: MutationObserver | undefined;

  private dynamicStyleSheet: CSSStyleSheet | undefined;

  private dynamicStyleElement: HTMLStyleElement | undefined;

  private isDensityExplicitlySet = false;

  private lastCspStyleText = '';

  private perfTracker = createPerfTracker();

  private renderStartTimeMs = 0;

  private layoutSyncFrameId: number | undefined;

  private isLayoutSyncMicrotaskPending = false;

  private layoutSyncPendingReasons = new Set<'autogrow' | 'scroll' | 'gutter'>();

  private unobserveSharedResize: (() => void) | undefined;

  private unobserveSharedIntersection: (() => void) | undefined;

  private containerWidthPx = 0;

  private containerHeightPx = 0;

  private isContainerHidden = false;

  private lastReportedSizeKey = '';

  private pendingIncrementalPatch: WarTextAreaIncrementalUpdate | undefined;

  private incrementalAnimTimer: ReturnType<typeof setTimeout> | undefined;

  private eventLogEntries: WarTextAreaEventLogEntry[] = [];

  private eventLogSeq = 0;

  private idCounter = 0;

  private lastGoodValue = '';

  private lastGoodPreviewNode: Node | undefined;

  private isDestroyedState = false;

  private previouslyFocusedElement: HTMLElement | null = null;

  private hasHadFocusOnDisconnect = false;

  private activePointerDrag:
    | {
        pointerId: number;
        startX: number;
        startY: number;
        startWidth: number;
        startHeight: number;
      }
    | undefined;
}
