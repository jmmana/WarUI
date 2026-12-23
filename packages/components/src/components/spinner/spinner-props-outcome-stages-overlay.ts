import type { PropertyDeclarations } from 'lit';
import { attributeUnlessFalse } from './spinner-constants.js';
import type { WarSpinnerEscalationStep,WarSpinnerEtaEstimator,WarSpinnerStage } from './spinner-control.js';
import { SpinnerPropsShapeProgressFrames } from './spinner-props-shape-progress-frames.js';

export class SpinnerPropsOutcomeStagesOverlay extends SpinnerPropsShapeProgressFrames {
  static override properties: PropertyDeclarations = {
    trackOutcome: { type: Boolean, attribute: 'track-outcome' },
    successMessage: { attribute: 'success-message' },
    errorMessage: { attribute: 'error-message' },
    escalation: { type: Boolean },
    escalationSteps: { attribute: false },
    retryable: { type: Boolean },
    maxRetries: { type: Number, attribute: 'max-retries' },
    retryLabel: { attribute: 'retry-label' },
    stages: { attribute: false },
    currentStage: { attribute: 'current-stage' },
    etaFormat: { attribute: 'eta-format' },
    etaEstimator: { attribute: false },
    slowAfter: { type: Number, attribute: 'slow-after' },
    persist: { type: Boolean },
    persistKey: { attribute: 'persist-key' },
    loading: { type: Boolean, reflect: true },
    mode: { reflect: true },
    autoPositionParent: {
      attribute: 'auto-position-parent',
      converter: attributeUnlessFalse,
    },
    smoothProgress: {
      attribute: 'smooth-progress',
      converter: attributeUnlessFalse,
    },
    stallTimeoutMs: { type: Number, attribute: 'stall-timeout-ms' },
    overlay: { type: Boolean, reflect: true },
    target: {},
    fullscreen: { type: Boolean, reflect: true },
    zIndex: { type: Number, attribute: 'z-index' },
    backdropColor: { attribute: 'backdrop-color' },
    backdropOpacity: { type: Number, attribute: 'backdrop-opacity' },
    backdropBlur: { type: Number, attribute: 'backdrop-blur' },
    blockInteraction: {
      attribute: 'block-interaction',
      converter: attributeUnlessFalse,
    },
    delay: { type: Number },
    minDuration: { type: Number, attribute: 'min-duration' },
    transition: {},
  };

  declare trackOutcome: boolean;

  declare successMessage: string;

  declare errorMessage: string;

  declare escalation: boolean;

  declare escalationSteps: readonly WarSpinnerEscalationStep[] | undefined;

  declare retryable: boolean;

  declare maxRetries: number | undefined;

  declare retryLabel: string;

  declare stages: readonly WarSpinnerStage[] | undefined;

  declare currentStage: string | undefined;

  declare etaFormat: string | undefined;

  declare etaEstimator: WarSpinnerEtaEstimator | undefined;

  declare slowAfter: number | undefined;

  declare persist: boolean;

  declare persistKey: string | undefined;

  declare loading: boolean;

  declare mode: 'inline' | 'overlay' | 'fullscreen';

  declare autoPositionParent: boolean;

  declare smoothProgress: boolean;

  declare stallTimeoutMs: number | undefined;

  declare overlay: boolean;

  declare target: string | Element | null | undefined;

  declare fullscreen: boolean;

  declare zIndex: number | undefined;

  declare backdropColor: string | undefined;

  declare backdropOpacity: number | undefined;

  declare backdropBlur: number | undefined;

  declare blockInteraction: boolean;

  declare delay: number | undefined;

  declare minDuration: number | undefined;

  declare transition: string;

  constructor() {
    super();
    this.trackOutcome = false;
    this.successMessage = 'Done';
    this.errorMessage = 'Failed';
    this.escalation = false;
    this.retryable = false;
    this.retryLabel = 'Retry';
    this.persist = false;
    this.loading = false;
    this.mode = 'inline';
    this.autoPositionParent = true;
    this.smoothProgress = true;
    this.overlay = false;
    this.fullscreen = false;
    this.blockInteraction = true;
    this.transition = 'fade';
  }
}
