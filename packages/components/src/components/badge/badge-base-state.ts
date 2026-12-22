import { WarElement } from '../../base/war-element.js';
import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { BadgeText } from './badge-locale.js';
import type { ChangeSnapshot, WarBadgeLogEntry } from './badge-types.js';
import { type WarBadgeHealth, RingLog, type WarBadgeFeatureState } from './reliability.js';
import { EVENT_LOG_SIZE } from './badge-constants.js';
import { getBadgeHost } from './badge-host.js';

/** Private state of the badge shared by every behavior class. */
export abstract class BadgeBaseState extends WarElement {
  private readonly catalog = new Messages();
  private readonly i18n = new BadgeText(this, this.catalog, () => ({
    numberingSystem: getBadgeHost(this).numberingSystem,
    pseudo: getBadgeHost(this).pseudoLocale,
  }));
  private isLangOwned = false;
  private seenLocale: { locale: string; direction: 'ltr' | 'rtl' } | undefined;
  private asyncSource: unknown;
  private asyncToken = 0;
  private cancelAsync: (() => void) | undefined;
  private lastCount: number | undefined;
  private autoDelta: number | undefined;
  private lastSignature: string | undefined;
  private reportedCount: number | undefined;
  private popTimer: ReturnType<typeof setTimeout> | undefined;
  private isOwnRole = false;
  private isOverflow = false;
  private hasBoundIntegration = false;
  private pendingOverflow: boolean | undefined;
  private seen = 0;
  private tipTimer: ReturnType<typeof setTimeout> | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private unbindAggregate: (() => void) | undefined;
  private isHovered = false;
  private isFocused = false;
  private isPinned = false;
  private isDetailsDismissed = false;
  private messageTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly pending = new Map<string, string>();
  private lastDescription: string | undefined;
  private baseline: ChangeSnapshot | undefined;
  private unbindFlip: (() => void) | undefined;
  private readonly hostVars = new Set<string>();
  private readonly baseVars = new Set<string>();
  private internals: ElementInternals | undefined;
  private isThemeApplied = false;
  /** Pointer and focus state for `states`; the tooltip flags below follow their own delay. */
  private isStateHovered = false;
  private isStateFocused = false;
  private isInvalidValue = false;
  private pendingFault: { source: string; error: unknown } | undefined;
  private faultCount = 0;
  private lastGoodView: unknown;
  private lastGoodDisplay: string | undefined;
  private lastHealth: WarBadgeHealth | undefined;
  private heldChanges = new Map<PropertyKey, unknown>();
  private readonly log = new RingLog<WarBadgeLogEntry>(EVENT_LOG_SIZE);
  private readonly warnings = new RingLog<string>(EVENT_LOG_SIZE);
  private readonly stats = {
    renders: 0,
    totalMs: 0,
    lastMs: 0,
    maxMs: 0,
    overBudget: 0,
    layoutReads: 0,
  };
  private readonly features = new Map<
    string,
    {
      loader: () => Promise<unknown>;
      state: WarBadgeFeatureState;
      loads: number;
      promise?: Promise<unknown>;
      result?: unknown;
    }
  >();
  private stopSize: (() => void) | undefined;
  private stopVisible: (() => void) | undefined;
  private lastSize: { width: number; height: number } | undefined;
}
