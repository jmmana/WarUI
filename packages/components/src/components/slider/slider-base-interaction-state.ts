import { type WarSliderBufferedRange, type NormalizedSliderZone } from './slider-model.js';
import { type WarSliderLazyFeature, type WarSliderBoundaryError } from './slider-reliability.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { type ValueKind } from './slider-constants.js';
import { type WarSliderInteractionCause } from './slider-event-types.js';
import { SliderRuntimePropertiesBase } from './slider-base-runtime-properties.js';

/** Holds the private interaction, drag, hold and portal state of the slider. */
export class SliderInteractionStateBase extends SliderRuntimePropertiesBase {
  declare private isDragging: boolean;

  declare private isHovering: boolean;

  declare private isPressed: boolean;

  declare private isFocused: boolean;

  declare private isJumping: boolean;

  declare private isHolding: boolean;

  declare private activeStepMode: 'normal' | 'fine' | 'coarse';

  declare private trackWidth: number;

  declare private containerWidth: number;

  declare private stamp: number;

  declare private isSubmitting: boolean;

  declare private isDebouncing: boolean;

  declare private isValidating: boolean;

  declare private isValidationShown: boolean;

  declare private isWarningConfirmed: boolean;

  declare private submitStatus: 'idle' | 'pending' | 'success' | 'error';

  declare private submitMessage: string;

  declare private linkMessage: string;

  declare private isInternalPending: boolean;

  declare private pendingTargetRaw: number | null;

  declare private confirmedRaw: number | null;

  declare private deviceErrorText: string;

  declare private isScheduleActive: boolean;

  declare private scheduleRemainingMs: number;

  declare private scheduleTotalMs: number;

  declare private scheduleLabel: string;

  declare private scheduleReturnExternal: number | string | Date | null;

  declare private scrubHoverRaw: number | null;

  declare private isSpeedPaused: boolean;

  declare private isReducedMotion: boolean;

  declare private isHydrated: boolean;

  declare private mediaBuffered: readonly WarSliderBufferedRange[] | null;

  declare private isTooltipDismissed: boolean;

  declare private isTooltipPinnedByKey: boolean;

  declare private isHoveringTooltip: boolean;

  declare private isForcedColorsMedia: boolean;

  declare private isSlottedLabel: boolean;

  declare private slottedLabelText: string;

  declare private isSlottedHeader: boolean;

  declare private slottedHeaderText: string;

  declare private isSlottedTooltip: boolean;

  declare private isSlottedEmpty: boolean;

  declare private isFocusVisible: boolean;

  declare private isVisibleInViewport: boolean;

  declare private lazyFeatureLoading: WarSliderLazyFeature | null;

  declare private lazyFeatureStatusStamp: number;

  declare private boundaryErrorState: WarSliderBoundaryError | null;

  declare private diagnosticsNonce: number;

  declare private sizeTier: 'full' | 'compact' | 'minimal';

  declare private invalidDataHint: string;

  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private readonly live = new LiveRegionController(this, { debounce: 0 });

  private unwatchLocale: (() => void) | undefined;

  private unwatchConfig: (() => void) | undefined;

  private loadedLocale: string | undefined;

  private internalRaw = 0;

  private valueKind: ValueKind = 'number';

  private hasExplicitValue = false;

  private isDirty = false;

  private activePointerId: number | null = null;

  private dragStartRaw = 0;

  private dragStartExternal: number | string | Date = 0;

  private dragStartClientX = 0;

  private dragStartClientY = 0;

  private dragOffsetPx = 0;

  private dragCause: WarSliderInteractionCause = 'pointer';

  private isDragChanged = false;

  private precisionAnchorRaw: number | null = null;

  private precisionAnchorPos = 0;

  private touchPending: {
    pointerId: number;
    startX: number;
    startY: number;
    track: HTMLElement;
    cause: WarSliderInteractionCause;
  } | null = null;

  private jumpTimer: number | null = null;

  private wheelDeltaAcc = 0;

  private wheelResetTimer: number | null = null;

  private isKeyRepeating = false;

  private keyRepeatStartRaw = 0;

  private keyRepeatStartExternal: number | string | Date = 0;

  private isKeyRepeatChanged = false;

  private repeatDelayTimer: number | null = null;

  private repeatIntervalTimer: number | null = null;

  private buttonActiveDir: -1 | 1 | null = null;

  private buttonStartRaw = 0;

  private buttonStartExternal: number | string | Date = 0;

  private isButtonChanged = false;

  private isButtonPointerHandled = false;

  private holdTimer: number | null = null;

  private holdStartedAt = 0;

  private holdStartRaw = 0;

  private holdStartExternal: number | string | Date = 0;

  private holdSource: 'pointer' | 'keyboard' | null = null;

  private holdPointerId: number | null = null;

  private holdLastMilestone = 0;

  private lastFeedbackAt = 0;

  private audioCtx: AudioContext | null = null;

  private isSyncing = false;

  private linkedEl: HTMLElement | null = null;

  private resizeObserver: ResizeObserver | null = null;

  private lastActiveZone: NormalizedSliderZone | null = null;
}
