/** `initialValues` given as a function that loads them. */
import { html, nothing } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import type { FormField } from './form-fields.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';

export class FormInitial {
  isLoading = false;
  isFailed = false;
  /** What the last load gave. */
  result: Record<string, unknown> | undefined;
  #run = 0;
  /** The fields this disabled, to enable them again. */
  readonly #locked = new Set<FormField>();

  constructor(readonly form: FormController) {}

  /** Fields cannot be edited while their values are on the way. */
  lock(): void {
    if (!this.isLoading) return;
    for (const group of this.form.groups)
      for (const element of group.elements) {
        if (element.disabled) continue;
        element.disabled = true;
        this.#locked.add(element);
      }
  }

  #updateUnlocked(): void {
    for (const element of this.#locked) element.disabled = false;
    this.#locked.clear();
  }

  /** Loads the values and starts over from them; an older answer is ignored. */
  async load(): Promise<void> {
    const { host } = this.form;
    const source = host.initialValues;
    if (typeof source !== 'function') return;
    const run = ++this.#run;
    this.#setState(true, false);
    try {
      const found: unknown = await source();
      if (run !== this.#run) return;
      this.result = isPlainObject(found) ? found : {};
      this.#updateUnlocked();
      this.#setState(false, false);
      this.form.applyValues(this.result);
    } catch (error) {
      if (run !== this.#run) return;
      this.#updateUnlocked();
      this.#setState(false, true);
      host.onInitialLoadError?.(error);
      devWarn('war-form', `initialValues failed: ${String(error)}`);
      await host.updateComplete;
      host.shadowRoot?.querySelector<HTMLElement>('[part=retry]')?.focus();
    }
  }

  #setState(isLoading: boolean, isFailed: boolean): void {
    this.isLoading = isLoading;
    this.isFailed = isFailed;
    const { host, text } = this.form;
    if (isLoading) host.setAttribute('aria-busy', 'true');
    else host.removeAttribute('aria-busy');
    host.notice = isFailed
      ? html`<div part="load-error" role="alert">
          ${text('formInitialError')}
          <button part="retry" type="button" @click=${() => void this.load()}>
            ${text('formRetry')}
          </button>
        </div>`
      : nothing;
    this.lock();
    this.form.syncState();
  }
}
