
export type WarAlertDialogReason =
  | 'confirm'
  | 'cancel'
  | 'secondary'
  | 'close-button'
  | 'escape'
  | 'backdrop'
  | 'timeout'
  | 'remote'
  | 'preempted'
  | 'api';

export interface WarAlertDialogResult {
  confirmed: boolean;
  reason: WarAlertDialogReason;
  /** Text of the prompt field. */
  value: string;
  /** Selected checklist entries. */
  selected: string[];
  /** The "do not ask again" box was ticked. */
  isRemember: boolean;
}

export interface WarAlertDialogStep {
  heading: string;
  description?: string;
}

export interface WarAlertDialogContext {
  /** Shows a progress bar and a step label while `confirmAction` runs. */
  progress: (value: number, label?: string) => void;
  value: string;
  selected: string[];
}

export type WarAlertDialogStore = Pick<Storage, 'getItem' | 'setItem'>;
