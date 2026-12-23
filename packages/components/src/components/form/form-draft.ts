/** `persist`: keeps a draft in the browser's storage and brings it back. */
import { html, nothing } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { createFormCopy } from './form-data.js';
import { parseFormValue, formatFormValue } from './form-encoding.js';
import { createWithout, getSecretPaths } from './form-export.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';

interface Draft {
  savedAt: number;
  start: unknown;
  values: unknown;
}

export class FormDraft {
  #timer: ReturnType<typeof setTimeout> | undefined;
  #isRestored = false;

  constructor(readonly form: FormController) {
    form.host.addEventListener('war-form-success', () => this.clear());
  }

  /** Storage can be missing or refuse (private mode, quota): the form goes on. */
  #applyStorage<T>(use: (storage: Storage, key: string) => T): T | undefined {
    const options = this.form.host.persist;
    if (!options) return undefined;
    try {
      const { storage, key } = options;
      const chosen =
        typeof storage === 'string' ? globalThis[`${storage}Storage`] : storage;
      return use(chosen, key);
    } catch (error) {
      devWarn('war-form', `the draft could not be stored: ${String(error)}`);
      return undefined;
    }
  }

  /** The starting values as text, to know whether a draft still fits them. */
  #getStart(): unknown {
    const secrets = getSecretPaths(this.form);
    const { initial } = this.form.values;
    return formatFormValue(createWithout(initial, secrets));
  }

  /** Saves a little after the last change. */
  schedule(): void {
    const options = this.form.host.persist;
    if (!options) return;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.save(), options.debounceMs ?? 500);
  }

  save(): void {
    const { values, host } = this.form;
    const excluded = [
      ...getSecretPaths(this.form),
      ...(host.persist?.exclude ?? []),
    ];
    this.#applyStorage((storage, key) => {
      if (!values.isDirty) return storage.removeItem(key);
      const draft: Draft = {
        savedAt: Date.now(),
        start: values.defaults.size ? this.#getStart() : {},
        values: formatFormValue(createWithout(values.current, excluded)),
      };
      storage.setItem(key, JSON.stringify(draft));
    });
  }

  clear(): void {
    clearTimeout(this.#timer);
    this.#applyStorage((storage, key) => storage.removeItem(key));
    this.form.host.notice = nothing;
  }

  /** Once, after the fields are known: puts back a draft that still fits. */
  restore(): void {
    const options = this.form.host.persist;
    if (!options || this.#isRestored || !this.form.groups.length) return;
    this.#isRestored = true;
    this.#applyStorage((storage, key) => {
      const text = storage.getItem(key);
      if (!text) return;
      const draft = JSON.parse(text) as Draft;
      const isExpired =
        options.ttl !== undefined && Date.now() - draft.savedAt > options.ttl;
      const isStale =
        JSON.stringify(draft.start) !== JSON.stringify(this.#getStart());
      if (isExpired || isStale) return storage.removeItem(key);
      this.#apply(parseFormValue(draft.values));
    });
  }

  #apply(saved: unknown): void {
    if (!isPlainObject(saved)) return;
    const { values, writes, host } = this.form;
    values.current = createFormCopy(saved);
    // What was never saved keeps what the form has.
    for (const group of this.form.groups) values.register(group);
    writes.renderAll();
    this.form.syncState();
    this.#renderBanner();
    host.onDraftRestored?.(this.form.getValues());
  }

  #renderBanner(): void {
    const { host, text } = this.form;
    const close = () => (host.notice = nothing);
    const discard = () => {
      this.clear();
      this.form.writes.reset();
    };
    host.notice = html`<div part="draft" role="status">
      ${text('formDraftRestored')}
      <button part="discard" type="button" @click=${discard}>
        ${text('formDraftDiscard')}
      </button>
      <button part="keep" type="button" @click=${close}>
        ${text('formDraftKeep')}
      </button>
    </div>`;
  }
}
