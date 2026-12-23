import { createBackToTopId } from './back-to-top-ids.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { DirectionTracker, type WarBackToTopReason } from './appearance.js';
import type { Motion } from './scroll-motion.js';
import { AvoidWatcher } from './placement.js';
import { BackToTopRingLog, type WarBackToTopLogEntry, BACK_TO_TOP_EVENT_LOG_LIMIT, type WarBackToTopFeatureState } from './back-to-top-reliability.js';
import { getBackToTopHost } from './back-to-top-host.js';

/** Private state of the back-to-top button shared by every behavior class. */
export abstract class BackToTopBaseState extends WarElement {
  private readonly localize = new LocalizeController(this);
  private readonly messages = new Messages();
  private lastLocale: string | undefined;
  private lastDirection: 'ltr' | 'rtl' | undefined;
  private readonly instanceTooltipId = `war-back-to-top-tooltip-${createBackToTopId()}`;
  private tooltipTimer: unknown;
  private instanceStyle: HTMLStyleElement | undefined;
  private edgeOffset: string | undefined;
  private layerValue: string | undefined;
  private sectionIndex = -1;
  private hasConfirmationOpened = false;
  private readonly tracker = new DirectionTracker();
  private isShownState = false;
  private lastReason: WarBackToTopReason = 'top';
  private unbind: (() => void) | undefined;
  private tracked: Element | null | undefined;
  private frame: number | undefined;
  private delayTimer: unknown;
  private hasJumped = false;
  private stableHeight = 0;
  private active: Motion | undefined;
  private isRuleHidden = false;
  private milestone = 0;
  private isLayerSet = false;
  private readonly avoider = new AvoidWatcher(() => getBackToTopHost(this).syncSchedule());
  private readonly log = new BackToTopRingLog<WarBackToTopLogEntry>(
    BACK_TO_TOP_EVENT_LOG_LIMIT,
  );
  private readonly warnings = new BackToTopRingLog<string>(
    BACK_TO_TOP_EVENT_LOG_LIMIT,
  );
  private readonly stats = {
    renders: 0,
    totalMs: 0,
    lastMs: 0,
    maxMs: 0,
    overBudget: 0,
    layoutReads: 0,
  };
  private readonly heldChanges = new Map<PropertyKey, true>();
  private readonly features = new Map<
    string,
    {
      loader: () => Promise<unknown>;
      state: WarBackToTopFeatureState;
      loads: number;
      promise?: Promise<void>;
      result?: unknown;
    }
  >();
  private pendingFault: { source: string; error: unknown } | undefined;
  private faultCount = 0;
  private stopSize: (() => void) | undefined;
  private stopVisible: (() => void) | undefined;
  private lastSize: { width: number; height: number } | undefined;
  private isHoldingFocus = false;
}
