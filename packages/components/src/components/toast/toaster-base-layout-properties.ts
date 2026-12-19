import { ToasterBaseBehavior } from './toaster-base-behavior.js';
import type { WarToasterResponsiveRule } from './toast-responsive.js';
import type { WarToasterPosition, WarToasterDurationByType, WarToasterQueueOverflow, WarToasterActionDismiss, WarToasterActionDuration, WarToasterCloseButton, WarToasterActionLayout, WarToasterProgress, WarToasterPauseScope } from './toaster-types.js';
import { text } from './toaster-lifecycle.js';
import { focus, pause, close } from './toaster-focus.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de posición, apilado, visibilidad y diseño de `WarToaster`. */
export class ToasterBaseLayoutProperties extends ToasterBaseBehavior {
  static override properties: PropertyDeclarations = {
    toasterId: { type: String, attribute: 'toaster-id' },
    position: { type: String, reflect: true },
    maxVisible: { type: Number, attribute: 'max-visible' },
    defaultDuration: { type: Number, attribute: 'default-duration' },
    durationByType: { attribute: false },
    queueOverflow: { type: String, attribute: 'queue-overflow' },
    dedupeWindow: { type: Number, attribute: 'dedupe-window' },
    groupThreshold: { type: Number, attribute: 'group-threshold' },
    groupSummary: { type: String, attribute: 'group-summary' },
    hookTimeout: { type: Number, attribute: 'hook-timeout' },
    noPauseOnHover: { type: Boolean, attribute: 'no-pause-on-hover' },
    noPauseOnFocus: { type: Boolean, attribute: 'no-pause-on-focus' },
    noPauseOnPageHidden: {
      type: Boolean,
      attribute: 'no-pause-on-page-hidden',
    },
    closeButton: { type: String, attribute: 'close-button' },
    actionLayout: { type: String, attribute: 'action-layout', reflect: true },
    actionDismiss: { type: String, attribute: 'action-dismiss' },
    actionDuration: { type: String, attribute: 'action-duration' },
    dismissOnClick: { type: Boolean, attribute: 'dismiss-on-click' },
    clickThrough: { type: Boolean, attribute: 'click-through', reflect: true },
    progress: { type: String },
    pauseOnBlur: { type: Boolean, attribute: 'pause-on-blur' },
    pauseScope: { type: String, attribute: 'pause-scope' },
    hotkey: { type: String },
    regionLabel: { type: String, attribute: 'region-label' },
    responsive: { attribute: false },
    portalTarget: { attribute: false },
    disablePortal: { type: Boolean, attribute: 'disable-portal' },
    breakpoints: { attribute: false },
  };

  declare toasterId: string;

  declare position: WarToasterPosition;

  declare maxVisible: number | undefined;

  declare defaultDuration: number | undefined;

  declare durationByType: WarToasterDurationByType | undefined;

  declare queueOverflow: WarToasterQueueOverflow | undefined;

  declare dedupeWindow: number | undefined;

  /** Toasts per groupId from which they merge into one summary toast (0 = off). */
  declare groupThreshold: number | undefined;

  /** Summary text; `{count}` and `{group}` are replaced. */
  declare groupSummary: string | undefined;

  declare hookTimeout: number | undefined;

  declare noPauseOnHover: boolean;

  declare noPauseOnFocus: boolean;

  declare noPauseOnPageHidden: boolean;

  declare closeButton: WarToasterCloseButton;

  declare actionLayout: WarToasterActionLayout;

  declare actionDismiss: WarToasterActionDismiss;

  declare actionDuration: WarToasterActionDuration | undefined;

  declare dismissOnClick: boolean;

  declare clickThrough: boolean;

  declare progress: WarToasterProgress;

  declare pauseOnBlur: boolean;

  declare pauseScope: WarToasterPauseScope;

  declare hotkey: string | null | undefined;

  declare regionLabel: string | undefined;

  declare responsive: Record<string, WarToasterResponsiveRule> | undefined;

  /** Where the region is mounted: an element, a selector or a function; body by default when set but unresolvable. */
  declare portalTarget: Element | string | (() => Element | null) | undefined;

  declare disablePortal: boolean;

  declare breakpoints: Record<string, number> | undefined;

  constructor() {
    super();
    this.toasterId = 'default';
    this.position = 'bottom-end';
    this.noPauseOnHover = false;
    this.noPauseOnFocus = false;
    this.noPauseOnPageHidden = false;
    this.closeButton = 'always';
    this.actionLayout = 'inline';
    this.actionDismiss = 'always';
    this.dismissOnClick = false;
    this.clickThrough = false;
    this.progress = 'none';
    this.pauseOnBlur = false;
    this.pauseScope = 'toast';
    this.hotkey = 'F8';
  }
}
