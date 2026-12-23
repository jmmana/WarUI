import { WarPopoverBasePlacementProperties } from './popover-base-placement-properties.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { POPOVER_COUNTS } from './popover-shared.js';
import type { WarPopoverReason, WarPopoverStats } from './popover-types.js';

/** Private state, timers and observers shared by every part of the popover. */
export abstract class WarPopoverBaseState extends WarPopoverBasePlacementProperties {
  /** Recent events, newest last (at most 50). */
  readonly eventLog: { type: string; detail: unknown; at: number }[] = [];
  private readonly localize = new LocalizeController(this);
  private readonly uid = `war-popover-${++POPOVER_COUNTS.counter}`;
  private anchorElement: Element | null = null;
  private anchorCleanup: (() => void)[] = [];
  private openCleanup: (() => void)[] = [];
  private unsubscribeConfig?: () => void;
  private frame = 0;
  private frames = 0;
  private openTimer?: ReturnType<typeof setTimeout>;
  private closeTimer?: ReturnType<typeof setTimeout>;
  private phaseTimer?: ReturnType<typeof setTimeout>;
  private autoTimer?: ReturnType<typeof setTimeout>;
  private reason: WarPopoverReason = 'api';
  private pinned = false;
  private openedAt = 0;
  private abort?: AbortController;
  private loaded = false;
  private bound = false;
  private pendingBlur = false;
  private restoring = false;
  private placedAt = '';
  private positionMs = 0;
  private renders = 0;
  private lastSummary = '';
  private selectionRect?: DOMRect;
  private readonly stats: WarPopoverStats = {
    opens: 0,
    closes: 0,
    openMs: 0,
    reasons: {},
  };
  private readonly layer = {
    suspendTrap: () => {},
    resumeTrap: () => {},
  };
}
