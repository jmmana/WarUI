import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseHandlers } from './signature-pad-base-handlers.js';

/** Form callbacks of the signature pad. */
export abstract class SignaturePadBaseForm extends SignaturePadBaseHandlers {
  get form(): HTMLFormElement | null {
    const host = getSignaturePadHost(this);
    return host.internals?.form ?? null;
  }


  /** Tells whether the pad is disabled by itself or by its form. @exception default-path */
  get effectivelyDisabled(): boolean {
    const host = getSignaturePadHost(this);
    return host.disabled || host.formDisabled;
  }


  formDisabledCallback(disabled: boolean): void {
    const host = getSignaturePadHost(this);
    host.formDisabled = disabled;
  }


  formResetCallback(): void {
    const host = getSignaturePadHost(this);
    host.value = this.getAttribute('value') ?? '';
    host.strokes = [];
    host.done = [];
    host.undone = [];
    host.uploaded = '';
    host.typedName = '';
    host.dirty = false;
    host.touched = false;
    host.accepted = false;
    host.loaded = '';
    this.requestUpdate();
  }
}
