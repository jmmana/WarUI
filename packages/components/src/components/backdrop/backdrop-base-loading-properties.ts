import { type WarBackdropState } from './backdrop-types.js';
import { type Hole } from './backdrop-values.js';
import { type PropertyDeclarations } from 'lit';
import { BackdropLocalePropertiesBase } from './backdrop-base-locale-properties.js';

/** Declares the loading, progress and private state properties of the backdrop. */
export class BackdropLoadingPropertiesBase extends BackdropLocalePropertiesBase {
  static override properties: PropertyDeclarations = {
    loading: { type: Boolean, reflect: true },
    message: {},
    detail: {},
    progress: { type: Number },
    steps: {},
    step: { type: Number },
    cancelAfter: { type: Number, attribute: 'cancel-after' },
    cancelLabel: { attribute: 'cancel-label' },
    timeout: { type: Number },
    errorMessage: { attribute: 'error-message' },
    retryLabel: { attribute: 'retry-label' },
    skeleton: { type: Boolean },
    skeletonLines: { type: Number, attribute: 'skeleton-lines' },
    successDuration: { type: Number, attribute: 'success-duration' },
    busyText: { attribute: 'busy-text' },
    doneText: { attribute: 'done-text' },
    shownProgress: { state: true },
    canCancel: { state: true },
    failed: { state: true },
    succeeded: { state: true },
    liveText: { state: true },
    pendingCount: { state: true },
    align: {},
    passZones: { attribute: 'pass-zones' },
    hoverDismiss: { type: Number, attribute: 'hover-dismiss' },
    propagation: {},
    phase: { state: true },
    hole: { state: true },
    failedImage: { state: true },
    loadedImage: { state: true },
  };

  declare loading: boolean;

  declare message: string | undefined;

  declare detail: string | undefined;

  declare progress: number | undefined;

  declare steps: string | readonly string[] | undefined;

  declare step: number;

  declare cancelAfter: number | undefined;

  declare cancelLabel: string;

  declare timeout: number | undefined;

  declare errorMessage: string;

  declare retryLabel: string;

  declare skeleton: boolean;

  declare skeletonLines: number;

  declare successDuration: number;

  declare busyText: string | undefined;

  declare doneText: string | undefined;

  declare protected shownProgress: number | undefined;

  declare protected canCancel: boolean;

  declare protected failed: boolean;

  declare protected succeeded: boolean;

  declare protected liveText: string;

  declare protected pendingCount: number;

  declare align: string;

  declare passZones: string;

  declare hoverDismiss: number;

  declare propagation: string;

  declare protected phase: WarBackdropState;

  declare protected hole: Hole | undefined;

  declare protected failedImage: string | undefined;

  declare protected loadedImage: string | undefined;

  constructor() {
    super();
    this.loading = false;
    this.step = 0;
    this.cancelLabel = '';
    this.errorMessage = '';
    this.retryLabel = '';
    this.skeleton = false;
    this.skeletonLines = 3;
    this.successDuration = 800;
    this.canCancel = false;
    this.failed = false;
    this.succeeded = false;
    this.liveText = '';
    this.pendingCount = 0;
    this.align = 'center';
    this.passZones = '';
    this.hoverDismiss = 0;
    this.propagation = 'pass';
    this.phase = 'hidden';
  }
}
