/** Binds the fields of a war-form to its values, events and state. */
import type { ReactiveController } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import { loadFeature } from '../../base/features.js';
import { lookupMessage } from '../../base/messages.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { FormChecks } from './form-checks.js';
import { createFormCopy, isSameFormData } from './form-data.js';
import type { FormText } from './form-field-rules.js';
import {
  getFormFields,
  isUndefinedElement,
  getFieldValue,
  setFieldValue,
  type FormFieldGroup,
} from './form-fields.js';
import { setNoValidate } from './form-native-validation.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import { FormSubmission } from './form-submit.js';
import type { WarFormState, WarFormValues } from './form-types.js';
import { FormValues, getValueEntries } from './form-values.js';
import type { WarForm } from './war-form.js';

/** The events that can mean a field changed. */
const CHANGE_EVENTS = ['input', 'change', 'war-input', 'war-change', 'war-value-change'];

export class FormController implements ReactiveController {
  readonly values = new FormValues();
  readonly checks = new FormChecks(this);
  readonly submission = new FormSubmission(this);
  readonly live: LiveRegionController;
  groups: FormFieldGroup[] = [];
  #seen = new WeakSet<Element>();
  /** What each element was last waited for, so one that never settles cannot loop. */
  readonly #awaited = new WeakMap<Element, boolean>();
  #observer: MutationObserver | undefined;
  #cleanups: (() => void)[] = [];
  #stateKey = '';
  /** The `initialValues` the store started from, and what it held then. */
  #declared: unknown;
  #declaredCopy: unknown;
  #isRebased = false;

  constructor(readonly host: WarForm) {
    this.live = new LiveRegionController(host, { politeness: 'assertive' });
  }

  hostConnected(): void {
    if (this.#cleanups.length || typeof MutationObserver === 'undefined') return;
    const listen = (type: string, listener: (event: Event) => void) => {
      this.host.addEventListener(type, listener);
      this.#cleanups.push(() => this.host.removeEventListener(type, listener));
    };
    for (const type of CHANGE_EVENTS) listen(type, (event) => this.#handleFieldEvent(event));
    listen('focusout', (event) => this.#handleFocusOut(event as FocusEvent));
    this.#observer = new MutationObserver(() => this.scan());
    this.#observer.observe(this.host, {
      childList: true,
      subtree: true,
      attributeFilter: ['name'],
    });
    this.#cleanups.push(() => this.#observer?.disconnect());
    if (!this.#isRebased) this.rebase();
    else this.scan();
  }

  hostDisconnected(): void {
    for (const cleanup of this.#cleanups.splice(0)) cleanup();
    this.submission.abort();
    this.checks.abort();
  }

  get text(): FormText {
    const locale = resolveLocale(WarUIConfig.get().locale, closestAttribute(this.host, 'lang'));
    return (key, values) => lookupMessage(key, locale, values as never);
  }

  /** The `<form>` the fields belong to: one inside the war-form, or one around it. */
  get form(): HTMLFormElement | null {
    return this.host.formElement;
  }

  /** Starts over from `initialValues`. */
  rebase(declared: unknown = this.host.initialValues): void {
    this.#isRebased = true;
    this.#declared = declared;
    this.#declaredCopy = createFormCopy(declared);
    this.#seen = new WeakSet();
    this.groups = [];
    this.values.rebase(declared);
    this.checks.clear();
    this.scan();
  }

  /** Registers fields that appeared, once their element is ready. */
  scan(): void {
    // Set before the element was drawn, or replaced since: start over from it.
    const declared = this.host.initialValues;
    if (declared !== this.#declared) {
      // A framework may pass an equal object on every render: keep what was typed.
      if (!isSameFormData(declared, this.#declaredCopy)) return this.rebase();
      this.#declared = declared;
    }
    const form = this.form;
    if (form) setNoValidate(this.host, form);
    const found = getFormFields(this.host);
    const fresh = found.filter((group) =>
      group.elements.some((element) => !this.#seen.has(element)),
    );
    this.groups = found.filter((group) => this.#isReady(group));
    for (const group of fresh) if (this.#isReady(group)) this.#applyField(group);
    this.checks.paint();
    this.syncState();
  }

  /** False while an element of the group is not defined or not rendered yet. */
  #isReady(group: FormFieldGroup): boolean {
    let isReady = true;
    for (const element of group.elements) {
      if (this.#seen.has(element)) continue;
      const isPending = isUndefinedElement(element);
      const isUnrendered = 'hasUpdated' in element && element.hasUpdated === false;
      if (!isPending && !isUnrendered) continue;
      isReady = false;
      if (this.#awaited.get(element) === isPending) continue;
      this.#awaited.set(element, isPending);
      const wait = isPending
        ? customElements.whenDefined(element.localName)
        : element.updateComplete!;
      void wait.then(() => this.host.isConnected && this.scan());
    }
    return isReady;
  }

  #applyField(group: FormFieldGroup): void {
    this.values.register(group);
    for (const element of group.elements) this.#seen.add(element);
  }

  #getGroup(event: Event): FormFieldGroup | undefined {
    const path = new Set(event.composedPath());
    return this.groups.find((group) => group.elements.some((element) => path.has(element)));
  }

  /** Reads after the field's own handlers have run, when its value is final. */
  #handleFieldEvent(event: Event): void {
    const group = this.#getGroup(event);
    if (group) queueMicrotask(() => this.#syncValue(group));
  }

  #syncValue(group: FormFieldGroup): void {
    if (!this.values.set(group.path, getFieldValue(group))) return;
    this.#handleValueChange(group.path);
  }

  /** Takes in values that were set on the elements without any event. */
  readAll(): void {
    this.scan();
    for (const group of this.groups) this.#syncValue(group);
  }

  #handleValueChange(path: string): void {
    this.syncState();
    this.#emitChange(path);
    void this.checks.handleChange(path);
  }

  #emitChange(path: string): void {
    this.emit('form-change', {
      path,
      value: path ? createFormCopy(getFormPathValue(this.values.current, path)) : undefined,
      values: this.getValues(),
      isDirty: this.values.isDirty,
    });
  }

  #handleFocusOut(event: FocusEvent): void {
    const group = this.#getGroup(event);
    if (!group) return;
    // Moving between the radios or boxes of one field is not leaving it.
    const next = event.relatedTarget as Node | null;
    if (next && group.elements.some((element) => element.contains(next))) return;
    this.values.touched.add(group.path);
    this.#syncValue(group);
    this.syncState();
    if (this.host.validateOn === 'blur') void this.checks.run(new Set([group.path]));
  }

  getValues(): WarFormValues {
    return createFormCopy(this.values.current);
  }

  /** Writes one value from code, as if the user had typed it. */
  setValue(path: string, value: unknown, shouldTouch = false): void {
    const canonical = parseCanonicalPath(path);
    if (!canonical) return;
    if (shouldTouch) this.values.touched.add(canonical);
    if (this.values.set(canonical, value)) {
      this.#applyValue(canonical);
      this.#handleValueChange(canonical);
    } else this.syncState();
  }

  /** Writes many values; objects merge key by key, lists are replaced. */
  setValues(values: unknown): void {
    const paths = getValueEntries(values)
      .filter(([path, value]) => this.values.set(path, value))
      .map(([path]) => path);
    if (!paths.length) return;
    for (const path of paths) this.#applyValue(path);
    this.syncState();
    this.#emitChange('');
    for (const path of paths) void this.checks.handleChange(path);
  }

  /** Shows the stored values in the fields at, above or below a path. */
  #applyValue(path: string): void {
    for (const group of this.groups) {
      const isRelated = [path, group.path].some((outer) =>
        [path, group.path].some(
          (inner) => inner.startsWith(`${outer}.`) || inner.startsWith(`${outer}[`),
        ),
      );
      if (group.path === path || isRelated)
        setFieldValue(group, getFormPathValue(this.values.current, group.path));
    }
  }

  /** Puts the starting values back and forgets errors; `values` sets a new start. */
  reset(values?: unknown): void {
    this.values.rebase(values === undefined ? this.values.initial : values);
    for (const group of this.groups)
      setFieldValue(group, getFormPathValue(this.values.current, group.path));
    this.checks.clear();
    this.submission.submitCount = 0;
    this.syncState();
    this.emit('form-reset', { values: this.getValues() });
  }

  getState(): WarFormState {
    const errors = this.checks.errors;
    return {
      values: this.getValues(),
      initialValues: createFormCopy(this.values.initial),
      errors,
      isDirty: this.values.isDirty,
      isTouched: this.values.touched.size > 0,
      isValid: Object.keys(errors).length === 0,
      isValidating: this.checks.pending > 0,
      isSubmitting: this.submission.isSubmitting,
      dirtyFields: this.values.dirtyFields,
      touchedFields: [...this.values.touched],
      submitCount: this.submission.submitCount,
    };
  }

  /** Reflects the state on the host and says when one of its flags changes. */
  syncState(): void {
    const flags = {
      dirty: this.values.isDirty,
      invalid: Object.keys(this.checks.errors).length > 0,
      validating: this.checks.pending > 0,
      submitting: this.submission.isSubmitting,
    };
    for (const [name, isOn] of Object.entries(flags)) this.host.toggleAttribute(name, isOn);
    const key = Object.values(flags).join();
    if (key === this.#stateKey) return;
    const isFirst = !this.#stateKey;
    this.#stateKey = key;
    if (!isFirst) this.emit('form-state-change', this.getState());
  }

  emit(name: string, detail: unknown, isCancelable = false): boolean {
    return this.host.dispatchEvent(
      new CustomEvent(`war-${name}`, {
        detail,
        bubbles: true,
        composed: true,
        cancelable: isCancelable,
      }),
    );
  }

  /** Loads the error display, so messages can be shown. */
  loadErrorView(): Promise<typeof import('./features/errors.js') | undefined> {
    return loadFeature<typeof import('./features/errors.js')>(this.host, 'errors');
  }
}
