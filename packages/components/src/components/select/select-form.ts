import type { WarSelectCloseDetail } from './select-types.js';
import { loadFeature } from '../../base/features.js';
import type { PropertyValues } from 'lit';
import { same } from './select-model.js';
import { SelectPersist } from './select-persist.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';


/** Form participation, validity and imperative methods of war-select. */
export abstract class SelectForm extends SelectPersist {
  /** Applies a pending multiple selection and closes. */
  done(): void {
    const draft = this.draft;
    const finish = () => {
      this.draft = undefined;
      this.dropKeptDraft();
      this.hide('select');
      if (draft) {
        const previousValue = this.getValue();
        this.actionName = 'apply';
        this.setList(draft, 'select', 'pointer');
        this.actionName = 'option';
        this.emit('apply', { value: draft, previousValue });
      }
      this.focusTrigger();
    };
    if (!draft) return finish();
    this.guard('before-apply', { value: draft }, finish);
  }


  /** Drops a pending multiple selection and closes. */
  cancel(): void {
    if (this.draft) this.emit('cancel', { value: this.getValue() });
    this.draft = undefined;
    this.dropKeptDraft();
    this.hide('escape');
    this.focusTrigger();
  }


  /** Changes the value and reports it with reason `api`. */
  setValue(value: unknown): void {
    if (!this.isSame(value, this.getValue()))
      this.commit(value, 'api', 'programmatic');
  }


  /** Restores the default value and the pristine validation state. */
  reset(): void {
    this.formResetCallback();
  }


  /** Whether the value differs from the default one. */
  get dirty(): boolean {
    return !this.isSame(this.getValue(), this.initial);
  }


  /** Whether focus has entered and left the control. */
  get touched(): boolean {
    return this.touchedState;
  }


  /** The option object of the current value, or `null`. */
  get selectedOption(): unknown {
    return this.selected?.option ?? null;
  }


  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }


  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }


  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }


  checkValidity(): boolean {
    this.syncForm();
    return isInternalsValid(this.internals) ?? !this.problem;
  }


  reportValidity(): boolean {
    this.syncForm();
    return handleInternalsReport(this.internals) ?? !this.problem;
  }


  /** Closes the list unless vetoed. */
  hide(reason: WarSelectCloseDetail['reason'] = 'api'): void {
    if (!this.shown) return;
    const allowed = this.emit(
      'before-close',
      { reason },
      { cancelable: reason !== 'locked' },
    );
    if (!allowed) return;
    this.open = false;
    this.closeReason = reason;
    this.takeQuery(reason);
    this.settleDraft(reason);
    this.apply(false);
    this.emit('close', { reason });
  }


  toggle(): void {
    if (this.shown) this.hide();
    else this.show();
  }


  /** Sets the search query, opening the list. */
  search(query: string): void {
    this.show();
    this.setQuery(query);
  }


  /** Drops cached results and loads again. */
  reload(): void {
    this.requests.clear();
    this.load(this.appliedQuery);
  }


  formResetCallback(): void {
    const next = this.resetValue;
    if (!this.isSame(next, this.getValue()))
      this.commit(next, 'reset', 'programmatic');
    this.reveal = false;
    this.touchedState = false;
    this.afterReset();
  }


  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }


  formStateRestoreCallback(state: unknown): void {
    if (!this.restoreState) return;
    this.value =
      this.items.find((item) => this.formText(item.value) === state)?.value ??
      state;
  }


  protected keptScroll = -1;

  protected viewport: ResizeObserver | undefined;

  protected watchedForm: HTMLFormElement | null = null;

  protected readonly revalidate = (event: Event) => {
    const name = (event.target as HTMLInputElement | null)?.name;
    if (name && this.dependsOn.includes(name)) this.syncForm();
  };


  /** Remembers the list scroll before new options render. */
  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (this.preserveScrollOnUpdate && this.shown && changed.has('options'))
      this.keptScroll =
        this.renderRoot.querySelector<HTMLElement>('[part=listbox]')
          ?.scrollTop ?? -1;
    if (!this.hasUpdated && this.value === undefined) this.value = this.initial;
    // The request code is fetched as soon as there is a loader to call.
    if (changed.has('loader') && this.loader) void loadFeature(this, 'loader');
    if (changed.has('loader') && this.hasUpdated) {
      this.requests.clear();
      this.warmed = false;
      this.loaded = undefined;
      this.pending = false;
      if (this.shown) this.load(this.appliedQuery);
    }
    const began = this.instrument ? performance.now() : 0;
    this.computeView();
    if (this.instrument)
      this.emit('perf', {
        phase: 'view',
        duration: performance.now() - began,
        count: this.view.length,
      });
    this.toggleAttribute('virtual-active', this.virtualised);
    if (this.locked) {
      this.hide('locked');
      this.open = false;
    } else if (this.open !== this.shown) this.apply(this.open);
    this.resolveMissing();
    this.settleSelection();
    this.settleSource();
  }


  /** Looks up the option of a value that is not in the list. */
  protected resolveMissing(): void {
    const value = this.getValue();
    if (!this.resolveValue || this.empty || this.selected) return;
    if (same(this.resolving, value)) return;
    this.resolving = value;
    void this.resolveValue(value).then(
      (option) => (this.resolved = option),
      () => undefined,
    );
  }
}
