import { defaultTrue } from './alert-constants.js';
import { type WarAlertPluralForms } from './format.js';
import { type WarAlertAction } from './actions.js';
import { type PropertyDeclarations } from 'lit';
import { AlertPlacementPropertiesBase } from './alert-base-placement-properties.js';

/** Declares the theme, lazy content, diagnostics and private state properties of the alert. */
export class AlertRuntimePropertiesBase extends AlertPlacementPropertiesBase {
  static override properties: PropertyDeclarations = {
    highContrast: { type: Boolean, attribute: 'high-contrast', reflect: true },
    severityTokens: { attribute: false },
    theme: { attribute: false },
    tokenMap: { attribute: false },
    formatTimestamp: { type: Boolean, attribute: 'format-timestamp' },
    timeZone: { type: String, attribute: 'time-zone' },
    calendar: { type: String },
    count: { type: Number },
    countMessages: { attribute: false },
    directionalIcon: { type: Boolean, attribute: 'directional-icon' },
    defaultOpen: { converter: defaultTrue, attribute: 'default-open' },
    ssrOpen: { type: Boolean, attribute: 'ssr-open' },
    validationFor: { type: String, attribute: 'validation-for' },
    lazyContent: { type: Boolean, attribute: 'lazy-content' },
    releaseContent: { type: Boolean, attribute: 'release-content' },
    observeSize: { type: Boolean, attribute: 'observe-size' },
    fallback: { type: String },
    contentErrorCallback: { attribute: false },
    virtualizeMessages: { type: Boolean, attribute: 'virtualize-messages' },
    overscan: { type: Number },
    onMetrics: { attribute: false },
    maxConcurrentOpen: { type: Number, attribute: 'max-concurrent-open' },
    testMode: { type: Boolean, attribute: 'test-mode', reflect: true },
    confirming: { state: true },
    overflowOpen: { state: true },
    failed: { state: true },
    firstMessage: { state: true },
    composing: { state: true },
    validationText: { state: true },
    rateLimited: { state: true },
    expiredActions: { state: true },
    waiting: { state: true },
    paused: { state: true },
    lifecycle: { state: true },
  };

  declare highContrast: boolean;

  declare severityTokens:
    { [severity: string]: { [token: string]: string } } | undefined;

  declare theme: { [token: string]: string } | undefined;

  declare tokenMap: { [componentToken: string]: string } | undefined;

  declare formatTimestamp: boolean;

  declare timeZone: string;

  declare calendar: string;

  declare count: number | undefined;

  declare countMessages: WarAlertPluralForms | undefined;

  declare directionalIcon: boolean;

  declare defaultOpen: boolean | undefined;

  declare ssrOpen: boolean;

  declare validationFor: string;

  declare lazyContent: boolean;

  declare releaseContent: boolean;

  declare observeSize: boolean;

  declare fallback: string;

  declare contentErrorCallback: ((error: unknown) => void) | undefined;

  declare virtualizeMessages: boolean;

  declare overscan: number;

  declare onMetrics:
    ((metric: { name: string; duration: number }) => void) | undefined;

  declare maxConcurrentOpen: number;

  declare testMode: boolean;

  declare protected confirming: WarAlertAction | undefined;

  declare protected overflowOpen: boolean;

  declare protected failed: boolean;

  declare protected firstMessage: number;

  declare protected composing: boolean;

  declare protected validationText: string;

  declare protected rateLimited: boolean;

  declare protected expiredActions: string[];

  declare protected waiting: boolean;

  declare protected paused: boolean;

  declare protected lifecycle: 'closed' | 'entering' | 'open' | 'exiting';

  constructor() {
    super();
    this.waiting = false;
    this.paused = false;
    this.lifecycle = 'open';
    this.highContrast = false;
    this.formatTimestamp = false;
    this.timeZone = '';
    this.calendar = '';
    this.directionalIcon = false;
    this.ssrOpen = false;
    this.validationFor = '';
    this.lazyContent = false;
    this.releaseContent = false;
    this.observeSize = false;
    this.fallback = '';
    this.virtualizeMessages = false;
    this.overscan = 4;
    this.maxConcurrentOpen = 0;
    this.testMode = false;
    this.overflowOpen = false;
    this.failed = false;
    this.firstMessage = 0;
    this.composing = false;
    this.validationText = '';
    this.rateLimited = false;
    this.expiredActions = [];
  }
}
