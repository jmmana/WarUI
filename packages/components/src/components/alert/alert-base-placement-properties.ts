import { defaultTrue } from './alert-constants.js';
import { type WarAlertStore, type WarAlertSelection } from './rules.js';
import { state } from './alert-visibility.js';
import { type PropertyDeclarations } from 'lit';
import { AlertActionPropertiesBase } from './alert-base-action-properties.js';

/** Declares the placement, visibility rule and focus properties of the alert. */
export class AlertPlacementPropertiesBase extends AlertActionPropertiesBase {
  static override properties: PropertyDeclarations = {
    placement: { type: String },
    placementBreakpoints: { attribute: false },
    position: { type: String },
    bannerTarget: { type: String, attribute: 'banner-target' },
    sticky: { type: Boolean },
    fixed: { type: Boolean },
    offset: { type: Number },
    stack: { type: String },
    stackGap: { type: Number, attribute: 'stack-gap' },
    stackOffset: { type: Number, attribute: 'stack-offset' },
    avoidCollisions: { type: String, attribute: 'avoid-collisions' },
    collisionPadding: { type: Number, attribute: 'collision-padding' },
    portal: { type: Boolean },
    portalHost: { type: String, attribute: 'portal-host' },
    maxWidth: { type: String, attribute: 'max-width' },
    measure: { type: Number },
    align: { type: String, reflect: true },
    contentAlign: { type: String, attribute: 'content-align', reflect: true },
    safeArea: { type: Boolean, attribute: 'safe-area' },
    safeAreaPadding: { type: Number, attribute: 'safe-area-padding' },
    anchor: { type: String },
    side: { type: String },
    when: { converter: defaultTrue },
    visible: { converter: defaultTrue },
    suppressible: { type: Boolean },
    suppressionKey: { type: String, attribute: 'suppression-key' },
    visibleFrom: { type: String, attribute: 'visible-from' },
    visibleUntil: { type: String, attribute: 'visible-until' },
    now: { attribute: false },
    maxShows: { type: Number, attribute: 'max-shows' },
    frequency: { type: Number },
    escalateAfter: { type: Number, attribute: 'escalate-after' },
    escalatedSeverity: { type: String, attribute: 'escalated-severity' },
    store: { attribute: false },
    select: { attribute: false },
    group: { type: String },
    groupPolicy: { type: String, attribute: 'group-policy' },
    deferUntil: { type: String, attribute: 'defer-until' },
    deferCondition: { attribute: false },
    morph: { type: Boolean },
    syncAcrossTabs: { type: Boolean, attribute: 'sync-across-tabs' },
    broadcastKey: { type: String, attribute: 'broadcast-key' },
    featureFlag: { type: String, attribute: 'feature-flag' },
    experimentVariant: { type: String, attribute: 'experiment-variant' },
    flagProvider: { attribute: false },
    flagFallback: { type: Boolean, attribute: 'flag-fallback' },
    closeOnEscape: { type: Boolean, attribute: 'close-on-escape' },
    autoFocus: { type: Boolean, attribute: 'auto-focus' },
    restoreFocus: { converter: defaultTrue, attribute: 'restore-focus' },
    initialFocus: { type: String, attribute: 'initial-focus' },
    statusText: { type: String, attribute: 'status-text' },
    respectReducedMotion: {
      converter: defaultTrue,
      attribute: 'respect-reduced-motion',
      reflect: true,
    },
    minTouchTarget: { type: Number, attribute: 'min-touch-target' },
    testId: { type: String, attribute: 'test-id' },
    stripTestIds: { type: Boolean, attribute: 'strip-test-ids' },
    colorScheme: { type: String, attribute: 'color-scheme', reflect: true },
  };

  declare placement: 'inline' | 'banner' | 'toast' | 'contextual';

  declare placementBreakpoints:
    { [minWidth: number]: 'inline' | 'banner' | 'toast' } | undefined;

  declare position:
    'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';

  declare bannerTarget: string | Element | undefined;

  declare sticky: boolean;

  declare fixed: boolean;

  declare offset: number;

  declare stack: string;

  declare stackGap: number;

  declare stackOffset: number;

  declare avoidCollisions: string;

  declare collisionPadding: number;

  declare portal: boolean;

  declare portalHost: string | Element | undefined;

  declare maxWidth: string;

  declare measure: number;

  declare align: 'start' | 'center' | 'end';

  declare contentAlign: 'start' | 'center' | 'end' | undefined;

  declare safeArea: boolean;

  declare safeAreaPadding: number;

  declare anchor: string | Element | undefined;

  declare side: 'top' | 'bottom' | 'start' | 'end';

  declare when: boolean | undefined;

  declare visible: boolean | undefined;

  declare suppressible: boolean;

  declare suppressionKey: string;

  declare visibleFrom: string;

  declare visibleUntil: string;

  declare now: (() => number) | undefined;

  declare maxShows: number;

  declare frequency: number;

  declare escalateAfter: number;

  declare escalatedSeverity: string;

  declare store: WarAlertStore | undefined;

  declare select: ((state: unknown) => WarAlertSelection) | undefined;

  declare group: string;

  declare groupPolicy: 'all' | 'first' | 'highest-severity';

  declare deferUntil: 'none' | 'idle' | 'interaction' | 'custom';

  declare deferCondition: (() => boolean) | undefined;

  declare morph: boolean;

  declare syncAcrossTabs: boolean;

  declare broadcastKey: string;

  declare featureFlag: string;

  declare experimentVariant: string;

  declare flagProvider:
    | ((flag: string) => boolean | string | Promise<boolean | string>)
    | undefined;

  declare flagFallback: boolean;

  declare closeOnEscape: boolean;

  declare autoFocus: boolean;

  declare restoreFocus: boolean;

  declare initialFocus: string;

  declare statusText: string;

  declare respectReducedMotion: boolean;

  declare minTouchTarget: number;

  declare testId: string;

  declare stripTestIds: boolean;

  declare colorScheme: 'light' | 'dark' | 'system' | undefined;

  constructor() {
    super();
    this.placement = 'inline';
    this.position = 'top-end';
    this.sticky = false;
    this.fixed = false;
    this.offset = 0;
    this.stack = '';
    this.stackGap = 8;
    this.stackOffset = 56;
    this.avoidCollisions = '';
    this.collisionPadding = 8;
    this.portal = false;
    this.maxWidth = '';
    this.measure = 0;
    this.align = 'start';
    this.safeArea = false;
    this.safeAreaPadding = 0;
    this.side = 'bottom';
    this.suppressible = false;
    this.suppressionKey = '';
    this.visibleFrom = '';
    this.visibleUntil = '';
    this.maxShows = 0;
    this.frequency = 0;
    this.escalateAfter = 0;
    this.escalatedSeverity = '';
    this.group = '';
    this.groupPolicy = 'all';
    this.deferUntil = 'none';
    this.morph = false;
    this.syncAcrossTabs = false;
    this.broadcastKey = '';
    this.featureFlag = '';
    this.experimentVariant = '';
    this.flagFallback = false;
    this.closeOnEscape = false;
    this.autoFocus = false;
    this.restoreFocus = true;
    this.initialFocus = '';
    this.statusText = '';
    this.respectReducedMotion = true;
    this.minTouchTarget = 0;
    this.testId = '';
    this.stripTestIds = false;
  }
}
