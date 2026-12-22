import { WarElement } from '../../base/war-element.js';
import type { WarCheckbox } from './war-checkbox.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { nextCheckboxInstanceId } from './checkbox-instance-id.js';
import { getCheckboxHost } from './checkbox-host.js';

/** Private state shared by every part of the checkbox. */
export abstract class CheckboxBaseState extends WarElement {
  private internals = this.attachInternals?.();

  private readonly localize = new LocalizeController(this);

  private currentChecked = false;

  private currentIndeterminate = false;

  private initialized = false;

  private formDisabled = false;

  private explicitChecked = false;

  private explicitIndeterminate = false;

  private readonly instanceId = nextCheckboxInstanceId();

  /** Returns the prefix for generated ids, using the host id in test mode. @exception default-path */
  private get idBase(): string {
    const host = getCheckboxHost(this);
    return host.testMode && this.id
      ? `war-checkbox-${this.id}`
      : `war-checkbox-${this.instanceId}`;
  }

  /** Returns the id of the label element. @exception default-path */
  private get labelId(): string {
    return `${this.idBase}-label`;
  }

  private get descriptionId(): string {
    return `${this.idBase}-description`;
  }

  private get helperId(): string {
    return `${this.idBase}-helper`;
  }

  private get errorId(): string {
    return `${this.idBase}-error`;
  }

  private lastUserActivation = Number.NEGATIVE_INFINITY;

  private pointerOrigin: { x: number; y: number } | null = null;

  private pointerMoved = false;

  private announcement = '';

  private groupAnnouncement = '';

  private autoFocusAttempted = false;

  private groupConstraintError = false;

  private pendingGroupSnapshot: Array<{
    member: WarCheckbox;
    checked: boolean;
    indeterminate: boolean;
  }> | null = null;

  private customValidityMessage = '';

  private validationError = '';

  private validationAttempted = false;

  /** @exception sync-preventDefault: an invalid value must cancel the submit event while it is dispatched. */
  private readonly onFormSubmit = (event: Event): void => {
    const host = getCheckboxHost(this);
    if (host.validateOn !== 'submit') return;
    if (!host.checkValidity()) event.preventDefault();
  };

  /** @exception sync-public-contract: form.reset() returns with the checkbox already reset. */
  private readonly onFormReset = (): void => getCheckboxHost(this).reset();
}
