import { type Item, isRecord } from './select-model.js';
import { without } from './select-multi.js';
import type { PropertyValues } from 'lit';
import { SelectAvailabilityRules } from './select-availability-rules.js';


/** What availability predicates receive. */
export interface WarSelectContext {
  selection: readonly unknown[];
  formValues: Readonly<Record<string, unknown>>;
}


/** Result of `isOptionDisabled`. */
export type WarSelectAvailability =
  boolean | { disabled: boolean; reason?: string };


export type WarSelectPredicate = (
  option: unknown,
  context: WarSelectContext,
) => WarSelectAvailability;


/** State of a whole group. */
export interface WarSelectGroupState {
  disabled?: boolean;
  hidden?: boolean;
  disabledReason?: string;
  /** Only one option of this group can be chosen. */
  exclusive?: boolean;
}


/** Disables, hides or shows values while `when` holds. */
export interface WarSelectRule {
  when: (context: WarSelectContext) => boolean;
  disable?: readonly unknown[];
  hide?: readonly unknown[];
  /** Values listed only while `when` holds. */
  show?: readonly unknown[];
  reason?: string;
}


/** Merged state of one option and where it came from. */
export interface WarSelectOptionAvailability {
  disabled: boolean;
  hidden: boolean;
  reason: string;
  sources: string[];
}

/** Disabled, hidden, dependent and mutually exclusive options. */
export abstract class SelectAvailability extends SelectAvailabilityRules {

  protected reject(item: Item): void {
    const reason = item.reason || 'disabled';
    this.emit('selection-rejected', { value: item.value, reason });
    if (item.reason) this.say(item.reason);
  }


  protected override get locked(): boolean {
    return super.locked || this.waitingForParent;
  }


  /** Error text, adding the stale notice under the `flag` policy. */
  protected override get problem(): string {
    const base = super.problem;
    if (base || this.staleSelectionPolicy !== 'flag') return base;
    return this.stale.length ? this.text('stale') : '';
  }


  /** Chosen values that are now disabled or hidden. */
  protected get stale(): unknown[] {
    const values = this.multiple ? this.list : [this.getValue()];
    return values.filter((value) => {
      const state = this.states.get(value);
      return state && (state.disabled || state.hidden);
    });
  }


  /** Removes or replaces selected values that are no longer available. */
  protected settleSelection(): void {
    const values = this.multiple ? this.list : [this.getValue()];
    const gone = values.filter((value) => {
      const state = this.states.get(value);
      if (!state) return false;
      return (
        (this.hiddenSelectedDisplay === 'clear' && state.hidden) ||
        (this.staleSelectionPolicy === 'remove' &&
          (state.hidden || state.disabled))
      );
    });
    if (!gone.length) return;
    const next = this.multiple
      ? without(this.list, gone, this.equal)
      : this.clearValue;
    this.commit(next, 'clear', 'programmatic');
  }


  /** Reads the watched form fields again when the watch settings change. */
  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('formValues') || changed.has('watchFields')) {
      const fields = this.watchFields;
      const stale =
        !fields.length ||
        changed.has('watchFields') ||
        fields.some((key) => this.watched[key] !== this.formValues[key]);
      if (stale) this.watched = { ...this.formValues };
    }
    if (changed.has('parentValue') || changed.has('optionsFrom'))
      this.loadChildren(changed.has('parentValue') && this.hasUpdated);
    super.willUpdate(changed);
  }


  /** Fills a dependent select; late answers of an older parent are ignored. */
  private loadChildren(parentChanged: boolean): void {
    if (!this.optionsFrom) return;
    const run = ++this.parentRun;
    const parent = this.parentValue;
    if (parentChanged) {
      if (this.onParentChange !== 'keep' && !this.empty)
        this.commit(
          this.multiple ? [] : this.clearValue,
          'clear',
          'programmatic',
        );
    }
    const done = (options: readonly unknown[]) => {
      if (run !== this.parentRun) return;
      this.children_ = options;
      this.pending = false;
      if (parentChanged) {
        const first = options[0];
        if (this.onParentChange === 'first' && first !== undefined) {
          const value =
            isRecord(first) && 'value' in first ? first.value : first;
          this.setValue(this.multiple ? [value] : value);
        }
        this.emitLate('dependency-change', { parent, count: options.length });
      }
    };
    if (this.waitingForParent) return done([]);
    const result = this.optionsFrom(parent);
    if (!(result instanceof Promise)) return done(result);
    this.children_ = [];
    this.pending = true;
    this.loadFailed = false;
    void result.then(done, (error: unknown) => {
      if (run !== this.parentRun) return;
      this.pending = false;
      this.loadFailed = true;
      this.emitLate('load-error', { query: '', error });
    });
  }


  /**
   * Announces an answer that may arrive late. A select that has left the page
   * keeps the state but stays silent: nobody can hear it, and its document may
   * already be gone.
   */
  private emitLate(name: string, detail: object): void {
    if (this.isConnected) this.emit(name, detail);
  }


  protected retryChildren(): void {
    this.loadChildren(false);
  }


  protected checkAvailability(): void {
    if (!this.resolveAvailability) return;
    if (this.resolved_ && Date.now() - this.resolvedAt < this.availabilityTtl)
      return;
    this.checkingAvailability = true;
    void this.resolveAvailability(this.items.map((item) => item.value)).then(
      (result) => {
        this.resolved_ = result;
        this.resolvedAt = Date.now();
        this.checkingAvailability = false;
        this.emitLate('availability-resolved', { count: result.size });
      },
      () => (this.checkingAvailability = false),
    );
  }


  private changeState(
    value: unknown,
    patch: { disabled?: boolean; hidden?: boolean; reason?: string },
  ): void {
    this.overrides.set(value, { ...this.overrides.get(value), ...patch });
    this.requestUpdate();
    this.emit('option-state-change', { value, ...patch, source: 'api' });
  }


  /** Disables or enables one option from code. */
  setOptionDisabled(value: unknown, disabled: boolean, reason?: string): void {
    this.changeState(value, { disabled, reason });
  }


  /** Hides or shows one option from code. */
  setOptionHidden(value: unknown, hidden: boolean): void {
    this.changeState(value, { hidden });
  }


  /** The merged state of an option from every source. */
  getOptionState(value: unknown): WarSelectOptionAvailability {
    this.refreshOptionStates();
    const item = this.itemOf(value);
    const found = item && this.states.get(item.value);
    return found
      ? { ...found, sources: [...found.sources] }
      : { disabled: false, hidden: false, reason: '', sources: [] };
  }


  getUnavailableOptions(): unknown[] {
    this.refreshOptionStates();
    return this.items
      .filter((item) => {
        const state = this.states.get(item.value);
        return state?.hidden || state?.disabled;
      })
      .map((item) => item.option);
  }


  /** Evaluates predicates again after outside data changed. */
  refreshOptionStates(): void {
    this.resolved_ = this.resolveAvailability ? this.resolved_ : undefined;
    this.watched = { ...this.formValues };
    this.computeView();
    this.requestUpdate();
  }
}

