import { WarElement } from '../../base/war-element.js';
import type { WarAlertDialogReason, WarAlertDialogResult } from './alert-dialog-types.js';

/** Private state shared by every part of the alert dialog. */
export abstract class AlertDialogBaseState extends WarElement {
  private leaving = false;

  private animation?: Animation;

  private shown = false;

  private mounted = false;

  private typed = '';

  private ticked = false;

  private remember = false;

  private excluded = new Set<string>();

  private waitingDelay = 0;

  private sessionLeft = 0;

  private holding = false;

  private failure = '';

  private progressValue = -1;

  private progressLabel = '';

  private undoPending = false;

  private cooling = false;

  private running = false;

  private reason: WarAlertDialogReason = 'api';

  private waiting: ((result: WarAlertDialogResult) => void)[] = [];

  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  private channel?: BroadcastChannel;

  private observer?: MutationObserver;
}
