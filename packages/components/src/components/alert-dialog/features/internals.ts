import type { WarAlertDialogLabels } from '../alert-dialog-i18n.js';
import type { WarModal } from '../../modal/war-modal.js';
import type {
  WarAlertDialogReason,
  WarAlertDialogResult,
} from '../war-alert-dialog.js';

/**
 * Members of WarAlertDialog shared with its feature modules.
 * Features cast the host: `host as unknown as AlertDialogInternals`.
 */
export interface AlertDialogInternals {
  readonly language: string;
  readonly modal: WarModal | null;
  readonly blocked: boolean;
  readonly motion: number;
  typed: string;
  isTicked: boolean;
  isRemember: boolean;
  excluded: Set<string>;
  waitingDelay: number;
  sessionLeft: number;
  isHolding: boolean;
  isUndoPending: boolean;
  isCooling: boolean;
  animation?: Animation;
  channel?: BroadcastChannel;
  timers: Map<string, ReturnType<typeof setTimeout>>;
  getText(): WarAlertDialogLabels;
  getResult(reason: WarAlertDialogReason): WarAlertDialogResult;
  applyLater(name: string, run: () => void, ms: number): void;
  handleValue(reason: WarAlertDialogReason): void;
  confirm(): Promise<void>;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  requestUpdate(): void;
  readonly handleUnload: (event: Event) => void;
}
