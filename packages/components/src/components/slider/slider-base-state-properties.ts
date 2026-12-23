import { type PropertyDeclarations } from 'lit';
import { type WarSliderBufferedRange } from './slider-model.js';
import { SliderLifecycleBase } from './slider-base-lifecycle.js';

/** Declares the internal reactive state properties of the slider. */
export class SliderStatePropertiesBase extends SliderLifecycleBase {
  static override properties: PropertyDeclarations = {
    isDragging: { state: true },
    isHovering: { state: true },
    isPressed: { state: true },
    isFocused: { state: true },
    isJumping: { state: true },
    isHolding: { state: true },
    activeStepMode: { state: true },
    trackWidth: { state: true },
    containerWidth: { state: true },
    stamp: { state: true },
    isSubmitting: { state: true },
    isDebouncing: { state: true },
    isValidating: { state: true },
    isValidationShown: { state: true },
    isWarningConfirmed: { state: true },
    submitStatus: { state: true },
    submitMessage: { state: true },
    linkMessage: { state: true },
    isInternalPending: { state: true },
    pendingTargetRaw: { state: true },
    confirmedRaw: { state: true },
    deviceErrorText: { state: true },
    isScheduleActive: { state: true },
    scheduleRemainingMs: { state: true },
    scheduleTotalMs: { state: true },
    scheduleLabel: { state: true },
    scheduleReturnExternal: { state: true },
    scrubHoverRaw: { state: true },
    isSpeedPaused: { state: true },
    isReducedMotion: { state: true },
    isHydrated: { state: true },
    mediaBuffered: { state: true },
    isTooltipDismissed: { state: true },
    isTooltipPinnedByKey: { state: true },
    isHoveringTooltip: { state: true },
    isForcedColorsMedia: { state: true },
  };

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


  constructor() {
    super();
    this.isDragging = false;
    this.isHovering = false;
    this.isPressed = false;
    this.isFocused = false;
    this.isJumping = false;
    this.isHolding = false;
    this.activeStepMode = 'normal';
    this.trackWidth = 0;
    this.containerWidth = 0;
    this.stamp = 0;
    this.isSubmitting = false;
    this.isDebouncing = false;
    this.isValidating = false;
    this.isValidationShown = false;
    this.isWarningConfirmed = false;
    this.submitStatus = 'idle';
    this.submitMessage = '';
    this.linkMessage = '';
    this.isInternalPending = false;
    this.pendingTargetRaw = null;
    this.confirmedRaw = null;
    this.deviceErrorText = '';
    this.isScheduleActive = false;
    this.scheduleRemainingMs = 0;
    this.scheduleTotalMs = 0;
    this.scheduleLabel = '';
    this.scheduleReturnExternal = null;
    this.scrubHoverRaw = null;
    this.isSpeedPaused = false;
    this.isReducedMotion = false;
    this.isHydrated = false;
    this.mediaBuffered = null;
    this.isTooltipDismissed = false;
    this.isTooltipPinnedByKey = false;
    this.isHoveringTooltip = false;
    this.isForcedColorsMedia = false;
  }
}
