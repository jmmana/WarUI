import { getCascadingSelectInternals } from './cascading-select-internals.js';
import { handleAbort } from './cascading-select-loading.js';
import { getCascadingSelectHost } from './cascading-select-host.js';
import { type PropertyValues } from 'lit';
import { willUpdate, updated } from './cascading-select-lifecycle.js';
import { type CascadingChangeDetail } from './cascading-select-types.js';
import { setValue, clear, reset, formResetCallback, formDisabledCallback, formStateRestoreCallback, checkValidity, reportValidity, validationMessage } from './cascading-select-form.js';
import { type CascadingNode } from './cascading-model.js';
import { show, hide, toggle, focus } from './cascading-select-popup.js';
import { CascadingSelectStateBase } from './cascading-select-base-state.js';

/** Holds the lifecycle callbacks and form-associated methods of the cascading select. */
export class CascadingSelectLifecycleBase extends CascadingSelectStateBase {
  override connectedCallback(): void {
    const internals = getCascadingSelectInternals(this);
    super.connectedCallback();
    internals.disposed = false;
    this.disposables.add(() => handleAbort(getCascadingSelectHost(this)));
    if (getCascadingSelectHost(this).value === undefined && getCascadingSelectHost(this).defaultValue !== undefined)
      getCascadingSelectHost(this).value = getCascadingSelectHost(this).defaultValue;
  }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getCascadingSelectHost(this), changed); }

  protected override updated(changed: PropertyValues): void { updated(getCascadingSelectHost(this), changed); }

  override disconnectedCallback(): void {
    const internals = getCascadingSelectInternals(this);
    clearTimeout(internals.hover);
    clearTimeout(internals.searchTimer);
    super.disconnectedCallback();
  }

  setValue(value: unknown, source: CascadingChangeDetail['source'] = 'api',): void { setValue(getCascadingSelectHost(this), value, source); }

  clear(): void { clear(getCascadingSelectHost(this)); }

  reset(): void { reset(getCascadingSelectHost(this)); }

  formResetCallback(): void { formResetCallback(getCascadingSelectHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getCascadingSelectHost(this), disabled); }

  formStateRestoreCallback(state: string | File | FormData | null): void { formStateRestoreCallback(getCascadingSelectHost(this), state); }

  /** Text posted for one selected node. */
  serialize: ((node: CascadingNode) => string) | undefined;

  checkValidity(): boolean { return checkValidity(getCascadingSelectHost(this)); }

  reportValidity(): boolean { return reportValidity(getCascadingSelectHost(this)); }

  get validationMessage(): string { return validationMessage(getCascadingSelectHost(this)); }

  show(): void { show(getCascadingSelectHost(this)); }

  hide(): void { hide(getCascadingSelectHost(this)); }

  toggle(): void { toggle(getCascadingSelectHost(this)); }

  override focus(): void { focus(getCascadingSelectHost(this)); }
}
