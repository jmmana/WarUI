import type { LocalizeController } from '../../../controllers/localize-controller.js';
import type { WarAlertAction, WarAlertFormControl } from '../actions.js';

/**
 * Members of WarAlert that stay private to applications but are shared with its
 * feature modules: `host as unknown as AlertInternals`.
 */
export interface AlertInternals {
  busy: boolean;
  severity: string | undefined;
  heading: string;
  description: string;
  actionsDisabled: boolean;
  actionDisabled: string[] | undefined;
  actionLoading: string[] | undefined;
  confirmDestructive: boolean;
  maxVisibleActions: number;
  updateOnAction: boolean;
  actionCallback: ((actionId: string) => unknown) | undefined;
  undoCallback: ((actionId: string) => void) | undefined;
  primaryAction: WarAlertAction | undefined;
  secondaryActions: WarAlertAction[] | undefined;
  undoAction: WarAlertAction | undefined;
  formControls: WarAlertFormControl[] | undefined;
  expiredActions: string[];
  confirming: WarAlertAction | undefined;
  overflowOpen: boolean;
  validationText: string;
  rateLimited: boolean;
  readonly locale: string;
  readonly localize: LocalizeController;
  readonly updateComplete: Promise<boolean>;
  readonly renderRoot: HTMLElement | DocumentFragment;
  partTestId(suffix: string): string | undefined;
  emit(
    name: string,
    detail?: unknown,
    options?: { cancelable?: boolean },
  ): boolean;
}
