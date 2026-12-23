import { WarElement } from '../../base/war-element.js';
import type {
  WarAlertDialogReason,
  WarAlertDialogResult,
} from './alert-dialog-types.js';

/** Private state shared by every part of the alert dialog. */
export abstract class AlertDialogBaseState extends WarElement {
  private isLeaving = false;

  private animation?: Animation;

  private isShown = false;

  private isMounted = false;

  private typed = '';

  private isTicked = false;

  private isRemember = false;

  private excluded = new Set<string>();

  private waitingDelay = 0;

  private sessionLeft = 0;

  private isHolding = false;

  private failure = '';

  private progressValue = -1;

  private progressLabel = '';

  private isUndoPending = false;

  private isCooling = false;

  private isRunning = false;

  private pendingDecision?: Promise<void>;

  private reason: WarAlertDialogReason = 'api';

  private waiting: ((result: WarAlertDialogResult) => void)[] = [];

  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  private channel?: BroadcastChannel;

  private observer?: MutationObserver;
}
