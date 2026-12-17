import { type TemplateResult, nothing } from 'lit';
import { type WarSliderEventDetail } from './slider-event-types.js';
import { type WarSliderScheduleRule, type WarSliderAnnouncementEntry } from './slider-model.js';
import { type WarSliderContrastCheck } from './slider-theme.js';
import { handleHostPointerEnter, handleHostPointerLeave, handleHostFocusIn, handleHostFocusOut } from './slider-host-events.js';
import { getSliderHost } from './slider-host.js';
import { SliderInteractionStateBase } from './slider-base-interaction-state.js';

/** Holds the private ids, portal, validation, link, stream, schedule and theme state of the slider. */
export class SliderFeatureStateBase extends SliderInteractionStateBase {
  private readonly uid = Math.random().toString(36).slice(2, 9);

  private readonly labelId = `war-slider-label-${this.uid}`;

  private readonly reasonId = `war-slider-reason-${this.uid}`;

  private readonly readoutId = `war-slider-readout-${this.uid}`;

  private readonly previewSummaryId = `war-slider-preview-${this.uid}`;

  private readonly endLabelsId = `war-slider-ends-${this.uid}`;

  private readonly loadingId = `war-slider-loading-${this.uid}`;

  private readonly popoverId = `war-slider-popover-${this.uid}`;

  private readonly errorId = `war-slider-error-${this.uid}`;

  private readonly warningId = `war-slider-warning-${this.uid}`;

  private readonly linkStatusId = `war-slider-link-${this.uid}`;

  private isPopoverOutsideBound = false;

  private portalHostEl: HTMLDivElement | null = null;

  private portalShadowRoot: ShadowRoot | null = null;

  private portalCleanupTheme: (() => void) | null = null;

  private portalTargetContainer: HTMLElement | null = null;

  private lastPortalPopoverTemplate: TemplateResult | typeof nothing = nothing;

  private isTouched = false;

  private customValidityMessage = '';

  private validationErrorList: string[] = [];

  private validationWarningList: string[] = [];

  private validationToken = 0;

  private debounceTimer: number | null = null;

  private pendingDebouncedDetail: WarSliderEventDetail | null = null;

  private isKeyReleasePending = false;

  private keyReleaseStartRaw = 0;

  private keyReleaseStartExternal: number | string | Date = 0;

  private registeredLinkGroup = '';

  private registeredLinkRoot: Node | null = null;

  private isRebalancing = false;

  private submitToken = 0;

  private restoredPersistKey = '';

  private isLastWarnActive = false;

  private boundMediaEl: HTMLMediaElement | null = null;

  private isMediaSyncing = false;

  private throttleTimer: number | null = null;

  private lastStreamAppliedAt = 0;

  private pendingStreamRaw: number | null = null;

  private streamBatchedCount = 0;

  private streamDroppedWhileDragging = 0;

  private deviceToken = 0;

  private scheduleTimer: number | null = null;

  private scheduleInterval: number | null = null;

  private scheduleEndsAt = 0;

  private activeScheduleRule: WarSliderScheduleRule | null = null;

  private isScheduleAutoStarted = false;

  private lastNonZeroSpeed = 1;

  private isSsrHydrateMatched = true;

  private isSsrHydrateNotified = false;

  private readonly pendingStatusId = `war-slider-pending-${this.uid}`;

  private readonly scheduleStatusId = `war-slider-schedule-${this.uid}`;

  private readonly descriptionId = `war-slider-desc-${this.uid}`;

  private readonly textAlternativeId = `war-slider-alt-${this.uid}`;

  private readonly tooltipId = `war-slider-tooltip-${this.uid}`;

  private readonly keymapId = `war-slider-keymap-${this.uid}`;

  private readonly headerId = `war-slider-header-${this.uid}`;

  private readonly emptyId = `war-slider-empty-${this.uid}`;

  private isThemeApplied = false;

  private hostAppliedVars = new Set<string>();

  private brandContrastCache: readonly WarSliderContrastCheck[] | null = null;

  private lastResolvedLocale: string | undefined;

  private lastResolvedDirection: 'ltr' | 'rtl' | undefined;

  private pendingShadowStyles: {
    trackTouchAction: string;
    compareRatio: string;
    arcSizePx: number;
    thumbStyle: Record<string, string>;
    arcThumbStyle: Record<string, string>;
    fillStyle: Record<string, string>;
    railMediaImage: string;
    bufferedStyles: Record<string, string>[];
    zoneStyles: Record<string, string>[];
    chapterLefts: string[];
    markStyles: Record<string, string>[];
    markerStyles: Record<string, string>[];
    pendingMarkerLeft: string;
    tickLefts: string[];
    zoneLabelLefts: string[];
    stopLefts: string[];
    compareClip: string;
    compareDividerLeft: string;
    effectFilter: string;
    effectOpacity: string;
    speedDur: string;
  } | null = null;

  private readonly handleHostPointerEnter = (): void => handleHostPointerEnter(getSliderHost(this));

  private readonly handleHostPointerLeave = (): void => handleHostPointerLeave(getSliderHost(this));

  private readonly handleHostFocusIn = (e: FocusEvent): void => handleHostFocusIn(getSliderHost(this), e);

  private readonly handleHostFocusOut = (e: FocusEvent): void => handleHostFocusOut(getSliderHost(this), e);

  private isMissingLabelWarned = false;

  private hasShadowFocusBeforeUpdate = false;

  private announceQueue: WarSliderAnnouncementEntry[] = [];

  private announceBurstTimer: number | null = null;

  private changeBaselineRaw = 0;

  private changeUpdateCount = 0;

  private isChangeInitialized = false;

  private dragTrackRect: DOMRect | null = null;

  private unobserveSharedResize: (() => void) | null = null;

  private intersectionObserver: IntersectionObserver | null = null;

  private unobserveSharedIntersection: (() => void) | null = null;

  private lastObservedTrackHeight = 0;

  private lastObservedBaseHeight = 0;

  private skippedHiddenResizes = 0;
}
