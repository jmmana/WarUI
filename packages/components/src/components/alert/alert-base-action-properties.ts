import { defaultTrue } from './alert-constants.js';
import { type WarAlertAction, type WarAlertFormControl } from './actions.js';
import { type PropertyDeclarations } from 'lit';
import { AlertContentPropertiesBase } from './alert-base-content-properties.js';

/** Declares the dismissal, timing and action properties of the alert. */
export class AlertActionPropertiesBase extends AlertContentPropertiesBase {
  static override properties: PropertyDeclarations = {
    loading: { type: Boolean, reflect: true },
    messages: { attribute: false },
    priority: { type: String },
    detailsOpen: { state: true },
    autoClose: { type: Boolean, attribute: 'auto-close' },
    duration: { type: Number },
    durationBySeverity: { attribute: false },
    pauseOnHover: { attribute: 'pause-on-hover', converter: defaultTrue },
    pauseOnFocus: { attribute: 'pause-on-focus', converter: defaultTrue },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    persistent: { type: Boolean },
    queue: { type: String },
    queuePriority: { type: Number, attribute: 'queue-priority' },
    showProgress: { type: Boolean, attribute: 'show-progress' },
    progressType: { type: String, attribute: 'progress-type' },
    historySize: { type: Number, attribute: 'history-size' },
    primaryAction: { attribute: false },
    secondaryActions: { attribute: false },
    undoAction: { attribute: false },
    actionOrder: { type: String, attribute: 'action-order' },
    formControls: { attribute: false },
    actionLoading: { attribute: false },
    actionDisabled: { attribute: false },
    confirmDestructive: { type: Boolean, attribute: 'confirm-destructive' },
    maxVisibleActions: { type: Number, attribute: 'max-visible-actions' },
    busy: { type: Boolean, reflect: true },
    actionsDisabled: { type: Boolean, attribute: 'actions-disabled' },
    updateOnAction: { type: Boolean, attribute: 'update-on-action' },
    actionCallback: { attribute: false },
    undoCallback: { attribute: false },
  };

  declare loading: boolean;

  declare messages: string[] | undefined;

  declare priority: 'all' | 'primary' | 'auto';

  declare detailsOpen: boolean;

  declare autoClose: boolean;

  declare duration: number;

  declare durationBySeverity: { [severity: string]: number } | undefined;

  declare pauseOnHover: boolean;

  declare pauseOnFocus: boolean;

  declare transitionDuration: number;

  declare persistent: boolean;

  declare queue: string;

  declare queuePriority: number;

  declare showProgress: boolean;

  declare progressType: 'bar' | 'thin';

  declare historySize: number;

  declare primaryAction: WarAlertAction | undefined;

  declare secondaryActions: WarAlertAction[] | undefined;

  declare undoAction: WarAlertAction | undefined;

  declare actionOrder: 'auto' | 'primary-first' | 'primary-last';

  declare formControls: WarAlertFormControl[] | undefined;

  declare actionLoading: string[] | undefined;

  declare actionDisabled: string[] | undefined;

  declare confirmDestructive: boolean;

  declare maxVisibleActions: number;

  declare busy: boolean;

  declare actionsDisabled: boolean;

  declare updateOnAction: boolean;

  declare actionCallback: ((actionId: string) => unknown) | undefined;

  declare undoCallback: ((actionId: string) => void) | undefined;

  constructor() {
    super();
    this.loading = false;
    this.messages = undefined;
    this.priority = 'all';
    this.detailsOpen = false;
    this.autoClose = false;
    this.duration = 5000;
    this.durationBySeverity = undefined;
    this.pauseOnHover = true;
    this.pauseOnFocus = true;
    this.transitionDuration = 0;
    this.persistent = false;
    this.queue = '';
    this.queuePriority = 0;
    this.showProgress = false;
    this.progressType = 'bar';
    this.historySize = 10;
    this.actionOrder = 'auto';
    this.confirmDestructive = false;
    this.maxVisibleActions = 0;
    this.busy = false;
    this.actionsDisabled = false;
    this.updateOnAction = false;
  }
}
