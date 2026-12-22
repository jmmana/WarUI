import type { TemplateResult } from 'lit';
import type { WarModal } from '../modal/war-modal.js';
import type { WarAlertDialogLabels } from './alert-dialog-i18n.js';
import type {
  WarAlertDialogReason,
  WarAlertDialogResult,
  WarAlertDialogStore,
} from './alert-dialog-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarAlertDialog } from './war-alert-dialog.js';

/** Every private member the chain classes of the alert dialog share. */
export interface AlertDialogHostInternals {
  excluded: Set<string>;
  isRemember: boolean;
  waiting: ((result: WarAlertDialogResult) => void)[];
  timers: Map<string, number>;
  readonly handleContentClick: (event: Event) => void;
  readonly handleUnload: (event: Event) => void;
  channel: BroadcastChannel | undefined;
  failure: string;
  modal: WarModal | null;
  applyAnimateDialog: (entering: boolean) => Promise<void>;
  getResult: (reason: WarAlertDialogReason) => WarAlertDialogResult;
  reason: WarAlertDialogReason;
  applyRelease: () => void;
  isLeaving: boolean;
  animation: Animation | undefined;
  waitingDelay: number;
  typed: string;
  isTicked: boolean;
  pendingDecision: Promise<void> | undefined;
  isRunning: boolean;
  progressValue: number;
  progressLabel: string;
  getText: () => WarAlertDialogLabels;
  applyValue: () => WarAlertDialogStore | undefined;
  handleValue: (reason: WarAlertDialogReason) => void;
  handleCancel: (reason: WarAlertDialogReason) => void;
  isSlotted: (name: string) => boolean;
  applySecondary: () => Promise<void>;
  emit: (
    name: string,
    detail: unknown,
    options?: { cancelable?: boolean },
  ) => boolean;
  blocked: boolean;
  isHolding: boolean;
  applyHold: () => void;
  handleHold: () => void;
  getOutside: (id: string) => string;
  getInitialSelector: () => string;
  language: string;
  readonly handleRequest: (event: Event) => void;
  readonly applySwallow: (event: Event) => void;
  readonly handleKey: (event: KeyboardEvent) => void;
  readonly handleTrigger: (event: Event) => void;
  observer: MutationObserver | undefined;
  isShown: boolean;
  applySettle: (result: WarAlertDialogResult) => void;
  isCooling: boolean;
  motion: number;
  isMounted: boolean;
  state: string;
  applyEntered: () => Promise<void>;
  applyLeft: () => void;
  renderModal: () => TemplateResult<1>;
}

/** The alert dialog with its private members visible to the base classes. */
export type AlertDialogHost = Pick<WarAlertDialog, keyof WarAlertDialog> &
  AlertDialogHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getAlertDialogHost(element: WarElement): AlertDialogHost {
  return element as unknown as AlertDialogHost;
}
