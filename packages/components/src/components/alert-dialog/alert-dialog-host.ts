import type { TemplateResult } from 'lit';
import type { WarModal } from '../modal/war-modal.js';
import type { WarAlertDialogLabels } from './alert-dialog-i18n.js';
import type { WarAlertDialogReason, WarAlertDialogResult, WarAlertDialogStore } from './alert-dialog-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarAlertDialog } from './war-alert-dialog.js';

/** Every private member the chain classes of the alert dialog share. */
export interface AlertDialogHostInternals {
  excluded: Set<string>;
  remember: boolean;
  waiting: ((result: WarAlertDialogResult) => void)[];
  timers: Map<string, number>;
  readonly onContentClick: (event: Event) => void;
  readonly onUnload: (event: Event) => void;
  channel: BroadcastChannel | undefined;
  failure: string;
  modal: WarModal | null;
  animateDialog: (entering: boolean) => Promise<void>;
  getResult: (reason: WarAlertDialogReason) => WarAlertDialogResult;
  reason: WarAlertDialogReason;
  applyRelease: () => void;
  leaving: boolean;
  animation: Animation | undefined;
  waitingDelay: number;
  typed: string;
  ticked: boolean;
  running: boolean;
  progressValue: number;
  progressLabel: string;
  getText: () => WarAlertDialogLabels;
  store: () => WarAlertDialogStore | undefined;
  handleValue: (reason: WarAlertDialogReason) => void;
  cancel: (reason: WarAlertDialogReason) => void;
  isSlotted: (name: string) => boolean;
  secondary: () => Promise<void>;
  blocked: boolean;
  holding: boolean;
  startHold: () => void;
  endHold: () => void;
  getOutside: (id: string) => string;
  initialSelector: () => string;
  language: string;
  readonly onRequest: (event: Event) => void;
  readonly swallow: (event: Event) => void;
  readonly onKey: (event: KeyboardEvent) => void;
  readonly onTrigger: (event: Event) => void;
  observer: MutationObserver | undefined;
  shown: boolean;
  settle: (result: WarAlertDialogResult) => void;
  cooling: boolean;
  motion: number;
  mounted: boolean;
  state: string;
  entered: () => Promise<void>;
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
