import type { PropertyDeclarations, PropertyValues } from 'lit';
import { isRecord, read, str, type Item } from './select-model.js';
import { add, has, toList, without } from './select-multi.js';
import { SelectValue } from './select-value.js';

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
export abstract class SelectAvailability extends SelectValue {
  static override properties: PropertyDeclarations = {
    isOptionDisabled: { attribute: false },
    isOptionHidden: { attribute: false },
    disabledReasonField: { attribute: 'disabled-reason-field' },
    disabledReasonDisplay: { attribute: 'disabled-reason-display' },
    disabledFocusMode: { attribute: 'disabled-focus-mode' },
    hiddenSelectedDisplay: { attribute: 'hidden-selected-display' },
    lockDisabledSelected: {
      type: Boolean,
      attribute: 'lock-disabled-selected',
    },
    groupStates: { attribute: false },
    emptyGroupBehavior: { attribute: 'empty-group-behavior' },
    optionRules: { attribute: false },
    conflicts: { attribute: false },
    conflictPolicy: { attribute: 'conflict-policy' },
    exclusiveBehavior: { attribute: 'exclusive-behavior' },
    requiresPolicy: { attribute: 'requires-policy' },
    formValues: { attribute: false },
    watchFields: { attribute: false },
    parentValue: { attribute: false },
    optionsFrom: { attribute: false },
    onParentChange: { attribute: 'on-parent-change' },
    staleSelectionPolicy: { attribute: 'stale-selection-policy' },
    searchExcludesDisabled: {
      type: Boolean,
      attribute: 'search-excludes-disabled',
    },
    showUnavailableToggle: {
      type: Boolean,
      attribute: 'show-unavailable-toggle',
    },
    resolveAvailability: { attribute: false },
    availabilityTtl: { type: Number, attribute: 'availability-ttl' },
    devInspector: { type: Boolean, attribute: 'dev-inspector' },
    revealUnavailable: { state: true },
    children_: { state: true },
    checkingAvailability: { state: true },
  };

  declare isOptionDisabled: WarSelectPredicate | undefined;
  declare isOptionHidden:
    ((option: unknown, context: WarSelectContext) => boolean) | undefined;
  /** Option field holding the reason. */
  declare disabledReasonField: string;
  declare disabledReasonDisplay: 'tooltip' | 'inline' | 'both' | 'none';
  /** `focusable` lets the keyboard reach disabled options. */
  declare disabledFocusMode: 'skip' | 'focusable';
  declare hiddenSelectedDisplay: 'trigger' | 'list' | 'clear';
  /** Chosen options that become disabled cannot be removed. */
  declare lockDisabledSelected: boolean;
  declare groupStates: Readonly<Record<string, WarSelectGroupState>>;
  declare emptyGroupBehavior: 'remove' | 'placeholder' | 'keep-header';
  declare optionRules: readonly WarSelectRule[];
  /** Pairs of values that cannot be chosen together. */
  declare conflicts: readonly (readonly [unknown, unknown])[];
  declare conflictPolicy: 'disable' | 'replace';
  declare exclusiveBehavior: 'clear-others' | 'disable-others';
  /** What happens with an option that `requires` others. */
  declare requiresPolicy: 'select' | 'block';
  declare formValues: Readonly<Record<string, unknown>>;
  /** Form fields that trigger a new evaluation; empty means all. */
  declare watchFields: readonly string[];
  declare parentValue: unknown;
  /** Options of a dependent select, from the parent value. */
  declare optionsFrom:
    | ((parent: unknown) => readonly unknown[] | Promise<readonly unknown[]>)
    | undefined;
  declare onParentChange: 'clear' | 'keep' | 'first';
  declare staleSelectionPolicy: 'keep' | 'remove' | 'flag';
  declare searchExcludesDisabled: boolean;
  declare showUnavailableToggle: boolean;
  /** Asks a service which values are unavailable, with reasons. */
  declare resolveAvailability:
    | ((
        values: readonly unknown[],
      ) => Promise<ReadonlyMap<unknown, string | undefined>>)
    | undefined;
  declare availabilityTtl: number;
  declare devInspector: boolean;
  declare protected revealUnavailable: boolean;
  declare protected children_: readonly unknown[] | undefined;
  declare protected checkingAvailability: boolean;

  private readonly overrides = new Map<
    unknown,
    { disabled?: boolean; hidden?: boolean; reason?: string }
  >();
  protected states = new Map<unknown, WarSelectOptionAvailability>();
  private watched: Readonly<Record<string, unknown>> = {};
  private parentRun = 0;
  private resolved_: ReadonlyMap<unknown, string | undefined> | undefined;
  private resolvedAt = 0;

  protected abstract computeView(): void;
  abstract setValue(value: unknown): void;

  constructor() {
    super();
    Object.assign(this, {
      disabledReasonField: 'disabledReason',
      disabledReasonDisplay: 'tooltip',
      disabledFocusMode: 'skip',
      hiddenSelectedDisplay: 'trigger',
      lockDisabledSelected: false,
      groupStates: {},
      emptyGroupBehavior: 'remove',
      optionRules: [],
      conflicts: [],
      conflictPolicy: 'disable',
      exclusiveBehavior: 'clear-others',
      requiresPolicy: 'select',
      formValues: {},
      watchFields: [],
      parentValue: undefined,
      onParentChange: 'clear',
      staleSelectionPolicy: 'keep',
      searchExcludesDisabled: false,
      showUnavailableToggle: false,
      availabilityTtl: 30000,
      devInspector: false,
      revealUnavailable: false,
      children_: undefined,
      checkingAvailability: false,
    });
  }

  protected get context(): WarSelectContext {
    const value = this.multiple ? this.working : [this.getValue()];
    return {
      selection: value.filter((v) => v !== null && v !== undefined),
      formValues: this.watched,
    };
  }

  protected get waitingForParent(): boolean {
    const parent = this.parentValue;
    return (
      Boolean(this.optionsFrom) &&
      (parent === undefined || parent === null || parent === '')
    );
  }

  private labelOf(value: unknown): string {
    return this.itemOf(value)?.label ?? str(value);
  }

  private field(value: unknown, name: string): unknown {
    const option = this.itemOf(value)?.option;
    return isRecord(option) ? option[name] : undefined;
  }

  private requirements(value: unknown): unknown[] {
    return toList(this.field(value, 'requires'));
  }

  /** The other side of every conflict that involves `value`. */
  private rivals(value: unknown): unknown[] {
    return this.conflicts.flatMap(([a, b]) =>
      this.equal(a, value) ? [b] : this.equal(b, value) ? [a] : [],
    );
  }

  private evaluate(
    item: Item,
    context: WarSelectContext,
    rules: readonly boolean[],
    picked: ReadonlySet<unknown>,
  ): WarSelectOptionAvailability {
    const state: WarSelectOptionAvailability = {
      disabled: false,
      hidden: false,
      reason: '',
      sources: [],
    };
    const off = (source: string, reason?: unknown) => {
      state.disabled = true;
      state.sources.push(source);
      if (typeof reason === 'string') state.reason ||= reason;
    };
    const hide = (source: string) => {
      state.hidden = true;
      state.sources.push(source);
    };
    const { option, value } = item;
    const record = isRecord(option) ? option : undefined;
    const group = this.groupStates[item.group];
    if (item.disabled)
      off('option', record && read(record, this.disabledReasonField, 0));
    if (record?.hidden) hide('option');
    if (group?.hidden) hide('group');
    if (group?.disabled) off('group', group.disabledReason);
    if (this.isOptionHidden?.(option, context)) hide('isOptionHidden');
    const verdict = this.isOptionDisabled?.(option, context);
    if (typeof verdict === 'object') {
      if (verdict.disabled) {
        off('isOptionDisabled', verdict.reason);
        state.reason = verdict.reason ?? state.reason;
      }
    } else if (verdict)
      off('isOptionDisabled', record?.[this.disabledReasonField]);
    this.optionRules.forEach((rule, i) => {
      const listed = (list?: readonly unknown[]) =>
        list !== undefined && has(list, value, this.equal);
      if (rules[i]) {
        if (listed(rule.disable)) off(`rule ${i + 1}`, rule.reason);
        if (listed(rule.hide)) hide(`rule ${i + 1}`);
      } else if (listed(rule.show)) hide(`rule ${i + 1}`);
    });
    // The set answers most of thousands of rows without walking the selection.
    const selected =
      picked.has(value) ||
      (Boolean(this.isValueEqual) && has(context.selection, value, this.equal));
    if (!selected) {
      const rival = this.rivals(value).find((other) =>
        has(context.selection, other, this.equal),
      );
      if (rival !== undefined && this.conflictPolicy === 'disable')
        off('conflict', this.text('incompatible', this.labelOf(rival)));
      if (this.exclusiveBehavior === 'disable-others') {
        const only = context.selection.find((v) => this.field(v, 'exclusive'));
        if (only !== undefined)
          off('exclusive', this.text('incompatible', this.labelOf(only)));
      }
      const missing = toList(record?.requires).find(
        (v) => !has(context.selection, v, this.equal),
      );
      if (missing !== undefined && this.requiresPolicy === 'block')
        off('requires', this.text('requires', this.labelOf(missing)));
      if (
        this.multiple &&
        this.maxSelected > 0 &&
        context.selection.length >= this.maxSelected
      )
        off('limit', this.text('maxReached', this.maxSelected));
    }
    if (this.resolved_?.has(value))
      off('resolveAvailability', this.resolved_.get(value));
    const override = this.overrides.get(value);
    if (override?.disabled !== undefined) {
      if (override.disabled) {
        off('api', override.reason);
        state.reason = override.reason ?? state.reason;
      } else Object.assign(state, { disabled: false, reason: '' });
    }
    if (override?.hidden !== undefined) {
      state.hidden = override.hidden;
      state.sources.push('api');
    }
    return state;
  }

  /** Writes the merged state of every option into the items. */
  protected applyAvailability(items: Item[]): Item[] {
    const context = this.context;
    const rules = this.optionRules.map((rule) => rule.when(context));
    this.states = new Map();
    const picked = new Set(context.selection);
    return items.map((item) => {
      const state = this.evaluate(item, context, rules, picked);
      this.states.set(item.value, state);
      return {
        ...item,
        // The limit is announced by the list; it is not a property of the option.
        disabled:
          state.disabled && state.sources.some((source) => source !== 'limit'),
        reason: state.reason,
      };
    });
  }

  /** Drops hidden options from the listed ones. */
  protected visible(items: Item[]): Item[] {
    return items.flatMap((item) => {
      if (!this.states.get(item.value)?.hidden) return [item];
      const kept =
        this.revealUnavailable ||
        (this.hiddenSelectedDisplay === 'list' && this.chosen(item.value));
      if (!kept) return [];
      const option = item.option;
      const reason =
        (isRecord(option) && typeof option.hiddenReason === 'string'
          ? option.hiddenReason
          : '') || this.text('unavailable');
      return [{ ...item, disabled: true, reason }];
    });
  }

  protected get unavailableCount(): number {
    return [...this.states.values()].filter((s) => s.hidden || s.disabled)
      .length;
  }

  protected override removable(values: readonly unknown[]): unknown[] {
    const free = super.removable(values);
    return this.lockDisabledSelected
      ? free.filter((value) => !this.states.get(value)?.disabled)
      : free;
  }

  /** Applies exclusive, conflict and prerequisite rules to a user choice. */
  protected override constrain(
    next: unknown[],
    before: unknown[],
  ): unknown[] | null {
    const added = without(next, before, this.equal);
    const dropped = without(before, next, this.equal);
    let result = next;
    for (const value of added) {
      const group = this.itemOf(value)?.group ?? '';
      const alone = Boolean(this.field(value, 'exclusive'));
      const replaced = result.filter(
        (other) =>
          !this.equal(other, value) &&
          ((alone && this.exclusiveBehavior === 'clear-others') ||
            Boolean(this.field(other, 'exclusive')) ||
            (this.groupStates[group]?.exclusive === true &&
              this.itemOf(other)?.group === group) ||
            (this.conflictPolicy === 'replace' &&
              has(this.rivals(value), other, this.equal))),
      );
      if (replaced.length) {
        result = without(result, replaced, this.equal);
        this.emit('selection-replaced', { value, replaced });
      }
      const required = this.requirements(value);
      if (required.length && this.requiresPolicy === 'select')
        result = add(result, required, 0, this.equal);
    }
    // Removing a prerequisite removes what depends on it, or is refused.
    for (const value of dropped) {
      const dependants = result.filter((other) =>
        has(this.requirements(other), value, this.equal),
      );
      if (!dependants.length || has(result, value, this.equal)) continue;
      if (this.requiresPolicy === 'block') {
        const reason = this.text('requiredBy', this.labelOf(dependants[0]));
        this.say(reason);
        this.emit('selection-rejected', { value, reason });
        return null;
      }
      return this.constrain(without(result, dependants, this.equal), before);
    }
    return result;
  }

  protected reject(item: Item): void {
    const reason = item.reason || 'disabled';
    this.emit('selection-rejected', { value: item.value, reason });
    if (item.reason) this.say(item.reason);
  }

  protected override get locked(): boolean {
    return super.locked || this.waitingForParent;
  }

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
