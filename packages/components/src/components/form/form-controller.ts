/** Binds the fields of a war-form to its values, events and state. */
import type { ReactiveController } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import { devWarn } from '../../base/dev-warn.js';
import { loadFeature } from '../../base/features.js';
import { lookupMessage } from '../../base/messages.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { renderAccess } from './form-access.js';
import { FormChecks } from './form-checks.js';
import { getTrigger } from './form-rule-run.js';
import { renderRuleHint, renderRuleMarks } from './form-rule-marks.js';
import { createFormCopy, isSameFormData } from './form-data.js';
import { createArrayApi } from './form-arrays.js';
import { createFormListeners, handleFieldEvents } from './form-events.js';
import { isFieldReady } from './form-ready.js';
import { FormExtras } from './form-extras.js';
import { FieldWatchers } from './form-field-watch.js';
import { getTypedValue, renderFormatted, UNREAD } from './form-format.js';
import { createStateCopy } from './form-state.js';
import { updateGoneFields } from './form-unmount.js';
import type { FormText } from './form-field-rules.js';
import {
  getFormFields,
  getSharedProblem,
  getSourceGroup,
  type FormField,
  type FormFieldGroup,
} from './form-fields.js';
import { setNoValidate } from './form-native-validation.js';
import { isRemovedItem } from './form-list-keys.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import { FormSubmission } from './form-submit.js';
import { createFormCalls } from './form-calls.js';
import { FormSubscriptions } from './form-subscriptions.js';
import type { WarFormState, WarFormValues } from './form-types.js';
import { FormValues } from './form-values.js';
import { FormWrites } from './form-writes.js';
import type { WarForm } from './war-form.js';

export class FormController implements ReactiveController {
  readonly values: FormValues;
  readonly checks = new FormChecks(this);
  readonly submission = new FormSubmission(this);
  readonly subscriptions = new FormSubscriptions(this);
  readonly writes = new FormWrites(this);
  readonly arrays = createArrayApi(this);
  readonly watchers = new FieldWatchers(this);
  readonly extras: FormExtras;
  readonly calls: ReturnType<typeof createFormCalls>;
  readonly live: LiveRegionController;
  /** For messages that come while the user works. */
  readonly polite: LiveRegionController;
  groups: FormFieldGroup[] = [];
  /** Elements in shadow roots, bound by `register().ref`. */
  readonly outer = new Set<FormField>();
  /** The paths a widget adapter is bound to. */
  readonly adapted = new Set<string>();
  /** Widgets that are read only when the values are. */
  readonly readers = new Set<() => void>();
  /** The elements custom bindings gave for their paths, for focus. */
  readonly refs = new Map<string, Element>();
  /** The path each element was last given its value for. */
  #seen = new WeakMap<Element, string>();
  /** What each element was last waited for, so one that never settles cannot loop. */
  readonly #awaited = new WeakMap<Element, boolean>();
  #stop: (() => void) | undefined;
  #stateKey = '';
  /** The `initialValues` the store started from, and what it held then. */
  #declared: unknown;
  #declaredCopy: unknown;
  #isRebased = false;

  constructor(readonly host: WarForm) {
    this.values = new FormValues(host);
    this.extras = new FormExtras(this);
    this.calls = createFormCalls(this);
    this.live = new LiveRegionController(host, { politeness: 'assertive' });
    this.polite = new LiveRegionController(host);
  }

  hostConnected(): void {
    if (this.#stop || typeof MutationObserver === 'undefined') return;
    this.#stop = createFormListeners(this);
    if (!this.#isRebased) this.rebase();
    else this.scan();
  }

  hostDisconnected(): void {
    this.#stop?.();
    this.#stop = undefined;
    this.submission.abort();
    this.checks.abort();
  }

  get text(): FormText {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this.host, 'lang'),
    );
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
    const isLoader = typeof declared === 'function';
    this.applyValues(isLoader ? this.extras.initial.result : declared);
    if (isLoader) void this.extras.initial.load();
  }

  /** Makes `declared` the start and shows it. */
  applyValues(declared: unknown): void {
    this.#seen = new WeakMap();
    this.groups = [];
    this.values.rebase(declared);
    this.checks.clear();
    this.extras.history.clear();
    if (this.host.isConnected) this.scan();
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
    const found = getFormFields(
      this.host,
      this.outer,
      (path) => this.values.getRule(path)?.valueProperty,
    );
    for (const group of updateGoneFields(this, this.groups, found))
      for (const element of group.elements) this.#seen.delete(element);
    const fresh = found.filter((group) =>
      group.elements.some((element) => this.#seen.get(element) !== group.path),
    );
    const rescan = () => void (this.host.isConnected && this.scan());
    const isHeld = (group: FormFieldGroup) =>
      isFieldReady(group, this.#seen, this.#awaited, rescan) &&
      !isRemovedItem(this.values.lists, group.path);
    this.groups = found.filter(isHeld);
    for (const group of fresh) if (isHeld(group)) this.#applyField(group);
    this.checks.paint();
    this.extras.handleScan();
    this.syncState();
  }

  #applyField(group: FormFieldGroup): void {
    const isShared = this.values.getRule(group.path)?.shared !== false;
    const problem = getSharedProblem(group, isShared);
    if (problem) devWarn('war-form', problem);
    this.values.register(group);
    renderAccess(this, group);
    renderRuleMarks(this, group);
    handleFieldEvents(this, group);
    for (const element of group.elements) this.#seen.set(element, group.path);
  }

  /** Makes the next scan show the stored values again, after items moved. */
  forgetFields(): void {
    this.#seen = new WeakMap();
  }

  getGroup(event: Event): FormFieldGroup | undefined {
    const path = new Set(event.composedPath());
    return this.groups.find((group) =>
      group.elements.some((element) => path.has(element)),
    );
  }

  /** Takes in what the user typed in a field; `source` is the one of several. */
  syncValue(group: FormFieldGroup, source?: Element): void {
    // Boxes and lists take no `readonly` of their own: show the held value.
    if (this.values.getRule(group.path)?.readOnly)
      return this.values.write(
        group,
        getFormPathValue(this.values.current, group.path),
      );
    const value = getTypedValue(this, getSourceGroup(group, source));
    if (value === UNREAD) return;
    const isChanged = this.values.set(group.path, value);
    const rule = this.values.getRule(group.path);
    if (rule?.formatOn === 'change' && this.watchers.typing.has(group.path))
      renderFormatted(this, group);
    if (!isChanged) return;
    if (source && group.elements.length > 1) this.values.mirror(group, source);
    renderRuleHint(this, group);
    this.#handleValueChange(group.path);
  }

  /** Takes in values that were set on the elements without any event. */
  readAll(): void {
    this.scan();
    for (const group of this.groups) this.syncValue(group);
    for (const read of this.readers) read();
  }

  #handleValueChange(path: string): void {
    if (this.host.touchOn === 'change') this.values.touched.add(path);
    this.syncState();
    this.emitChange(path);
    void this.checks.handleChange(path);
  }

  applyAccess(): void {
    for (const group of this.groups) {
      renderAccess(this, group);
      renderRuleMarks(this, group);
    }
    this.syncState();
  }

  /** Says once that values changed; an empty path means several. */
  emitChange(path: string): void {
    const detail = {
      path,
      value: path
        ? createFormCopy(getFormPathValue(this.values.current, path))
        : undefined,
      values: this.getValues(),
      isDirty: this.values.isDirty,
    };
    this.extras.handleChange(path);
    this.emit('form-change', detail);
    this.host.onValuesChange?.(detail.values, detail);
  }

  /** Marks a field touched or not; a touched one is checked when checks run on blur. */
  setTouched(name: string, isTouched: boolean): void {
    const path = parseCanonicalPath(name);
    if (!path) return;
    if (isTouched) this.values.touched.add(path);
    else this.values.touched.delete(path);
    this.syncState();
    if (isTouched && getTrigger(this, path) === 'blur')
      this.checks.handleBlur(path);
  }

  getValues(): WarFormValues {
    return createFormCopy(this.values.current);
  }

  getState(): WarFormState {
    return createStateCopy(this);
  }

  /** Reflects the state on the host and tells of changed flags; not inside a batch. */
  syncState(): void {
    if (this.subscriptions.depth) return;
    this.extras.align();
    const flags = {
      dirty: this.values.isDirty,
      invalid: Object.keys(this.checks.errors).length > 0,
      validating: this.checks.pending > 0,
      submitting: this.submission.isSubmitting,
    };
    for (const [name, isOn] of Object.entries(flags))
      this.host.toggleAttribute(name, isOn);
    this.subscriptions.commit();
    this.watchers.commit();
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
    return loadFeature<typeof import('./features/errors.js')>(
      this.host,
      'errors',
    );
  }
}
