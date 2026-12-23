import type { PropertyDeclarations } from 'lit';
import { type TemplateResult,nothing } from 'lit';
import { Announcer } from './spinner-a11y.js';
import type { WarSpinnerEscalationStep,WarSpinnerProgressSample,WarSpinnerTask } from './spinner-control.js';
import { getSpinnerHost } from './spinner-host.js';
import { ButtonScope,HoldCounter,InertScope,ShowGate } from './spinner-overlay.js';
import { PRE_UPGRADE_VALUES } from './spinner-props-appearance-motion.js';
import { SpinnerPropsButtonAccessibilityLocale } from './spinner-props-button-accessibility-locale.js';
import type { LayerMode,WarSpinnerSettled } from './spinner-types.js';

let nextGradientId = 1;

export class SpinnerPropsRuntimeState extends SpinnerPropsButtonAccessibilityLocale {
  static override properties: PropertyDeclarations = {
    holdCount: { state: true },
    cancelReady: { state: true },
    cancelSent: { state: true },
    outcomeStamp: { state: true },
    outcomeMessage: { state: true },
    escalationIndex: { state: true },
    restored: { state: true },
    revision: { state: true },
    frame: { state: true },
    imageFailed: { state: true },
    artworkVersion: { state: true },
    messageIndex: { state: true },
  };

  declare private holdCount: number;

  declare private cancelReady: boolean;

  declare private cancelSent: boolean;

  declare private outcomeStamp: number;

  declare private outcomeMessage: string | undefined;

  declare private escalationIndex: number;

  declare private restored: boolean;

  declare private revision: number;

  declare private frame: number;

  declare private imageFailed: boolean;

  declare private artworkVersion: number;

  declare private messageIndex: number;

  private readonly gradientId = `war-spinner-grad-${nextGradientId++}`;

  private activeSyncGroup: string | undefined;

  private syncOffsetMs = 0;

  private messageTimer: ReturnType<typeof setInterval> | undefined;

  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();

  private reported: boolean | undefined;

  private nextReason: string | undefined;

  private activeSince: number | undefined;

  private reportedMode: boolean | undefined;

  private reportedStage: string | undefined;

  private pendingPromises = 0;

  private lastSettled: WarSpinnerSettled | undefined;

  private attempts = 0;

  private retrying = false;

  private samples: WarSpinnerProgressSample[] = [];

  private readonly taskMap = new Map<string, WarSpinnerTask>();

  private unregister: (() => void) | undefined;

  private registeredName: string | undefined;

  private persistedKey: string | undefined;

  private timer: ReturnType<typeof setInterval> | undefined;

  private settleFrom: number | undefined;

  private readonly hostVars = new Set<string>();

  private readonly gate = new ShowGate((visible) => {
    getSpinnerHost(this).presented = visible;
  });

  private readonly holds = new HoldCounter((count) => {
    this.holdCount = count;
    this.emit('countchange', { count });
  });

  private readonly inertScope = new InertScope();

  private writingRole = false;

  private userAriaLabel: string | null = null;

  private autoAriaLabelSet = false;

  private labelObserver: MutationObserver | undefined;

  private observedLabelIds = '';

  private bridgedLabelText = '';

  private readonly announcer = new Announcer((text) => {
    this.announcement = text;
  });

  private startSpoken = false;

  private milestoneSpoken = 0;

  private completionSpoken = false;

  private trigger: HTMLElement | undefined;

  private restoreAfterCancel = false;

  private escapeDocument: Document | undefined;

  private motionQuery: MediaQueryList | undefined;

  private readonly warned = new Set<string>();

  private readonly diagnosticMessages: string[] = [];

  private pageHidden = false;

  private visibilityDocument: Document | undefined;

  private stallStartedAt: number | undefined;

  private stallRemainingMs: number | undefined;

  private stallFired = false;

  private lastStallValue: number | undefined;

  private slowHintStartedAt: number | undefined;

  private slowHintRemainingMs: number | undefined;

  private wrapped = false;

  private childObserver: MutationObserver | undefined;

  private busyTarget: Element | undefined;

  private busyPrevious: string | null = null;

  private positioned: { element: HTMLElement; previous: string } | undefined;

  private rectCleanup: (() => void) | undefined;

  private readonly buttonScope = new ButtonScope();

  private pendingButtonWidth: number | undefined;

  private anchorAvailable = true;

  private anchorCleanup: (() => void) | undefined;

  private anchorObserver: MutationObserver | undefined;

  private anchorTarget: Element | undefined;

  private anchorBusyPrevious: string | null = null;

  private anchorGeneratedId: string | undefined;

  private portalHost: HTMLElement | undefined;

  private portalRoot: ShadowRoot | undefined;

  private hasPortalFailed = false;

  private portalTemplate: TemplateResult | typeof nothing = nothing;

  private defaultsInitialized = false;

  private applyingConfigDefaults = false;

  private readonly explicitConfigProps = new Set<string>();

  private readonly appliedConfigValues: Record<string, string> = {};

  private slottedLabel = false;

  private unwatchTheme: (() => void) | undefined;

  private themeApplied = false;

  private unwatchLocale: (() => void) | undefined;

  private unwatchConfig: (() => void) | undefined;

  private unwatchSpinnerConfig: (() => void) | undefined;

  private batchFailed = false;

  private hasUpdatedOnce = false;

  private scheduled = false;

  private firedSteps = new Set<WarSpinnerEscalationStep>();

  private timeoutFired = false;

  private coverState:
    | {
        mode: LayerMode;
        container: Element | undefined;
        covered: Element[];
        block: boolean;
      }
    | undefined;

  private restoreDetail: { active: boolean; elapsed: number } | undefined;

  private roleDescriptionSet = false;

  constructor() {
    super();
    this.holdCount = 0;
    this.cancelReady = false;
    this.cancelSent = false;
    this.outcomeStamp = 0;
    this.escalationIndex = -1;
    this.restored = false;
    this.revision = 0;
    this.frame = 0;
    this.imageFailed = false;
    this.artworkVersion = 0;
    this.messageIndex = 0;
    this.defaultsInitialized = true;
    for (const [key, value] of Object.entries(PRE_UPGRADE_VALUES.get(this) ?? {})) {
      (this as unknown as Record<string, unknown>)[key] = value;
    }
    PRE_UPGRADE_VALUES.delete(this);
  }
}
