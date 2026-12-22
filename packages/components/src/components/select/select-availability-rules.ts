import { str, isRecord, type Item, read } from './select-model.js';
import { toList, has, without, add } from './select-multi.js';
import type { WarSelectContext, WarSelectGroupState, WarSelectOptionAvailability } from './select-availability.js';
import { SelectAvailabilityProperties } from './select-availability-properties.js';


/** Evaluation of option availability rules, conflicts and requirements. */
export abstract class SelectAvailabilityRules extends SelectAvailabilityProperties {
  protected readonly overrides = new Map<
    unknown,
    { disabled?: boolean; hidden?: boolean; reason?: string }
  >();

  protected states = new Map<unknown, WarSelectOptionAvailability>();

  protected watched: Readonly<Record<string, unknown>> = {};

  protected parentRun = 0;

  protected resolved_: ReadonlyMap<unknown, string | undefined> | undefined;

  protected resolvedAt = 0;


  protected abstract computeView(): void;

  abstract setValue(value: unknown): void;


  /** Context. @exception default-path */
  protected get context(): WarSelectContext {
    const value = this.multiple ? this.working : [this.getValue()];
    return {
      selection: value.filter((v) => v !== null && v !== undefined),
      formValues: this.watched,
    };
  }


  /** Waiting for parent. @exception default-path */
  protected get waitingForParent(): boolean {
    const parent = this.parentValue;
    return (
      Boolean(this.optionsFrom) &&
      (parent === undefined || parent === null || parent === '')
    );
  }


  protected labelOf(value: unknown): string {
    return this.itemOf(value)?.label ?? str(value);
  }


  protected field(value: unknown, name: string): unknown {
    const option = this.itemOf(value)?.option;
    return isRecord(option) ? option[name] : undefined;
  }


  protected requirements(value: unknown): unknown[] {
    return toList(this.field(value, 'requires'));
  }


  /** The other side of every conflict that involves `value`. */
  protected rivals(value: unknown): unknown[] {
    return this.conflicts.flatMap(([a, b]) =>
      this.equal(a, value) ? [b] : this.equal(b, value) ? [a] : [],
    );
  }


  protected evaluate(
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
    this.applyOptionFlags(item, off, record, hide, group, option, context, state);
    this.optionRules.forEach((rule, i) => {
      const listed = (list?: readonly unknown[]) =>
        list !== undefined && has(list, value, this.equal);
      if (rules[i]) {
        if (listed(rule.disable)) off(`rule ${i + 1}`, rule.reason);
        if (listed(rule.hide)) hide(`rule ${i + 1}`);
      } else if (listed(rule.show)) hide(`rule ${i + 1}`);
    });
    // The set answers most of thousands of rows without walking the selection.
    this.applySelectionRules(picked, value, context, off, record);
    this.applyApiOverrides(value, off, state);
    return state;
  }


  /** Applies the flags the option and its group carry to the availability state. */
  private applyOptionFlags(item: Item, off: (source: string, reason?: unknown) => void, record: Record<string, unknown> | undefined, hide: (source: string) => void, group: WarSelectGroupState | undefined, option: unknown, context: WarSelectContext, state: WarSelectOptionAvailability) {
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
  }

  /** Disables an unselected option that conflicts with or is blocked by the selection. */
  private applySelectionRules(picked: ReadonlySet<unknown>, value: unknown, context: WarSelectContext, off: (source: string, reason?: unknown) => void, record: Record<string, unknown> | undefined) {
    const selected = picked.has(value) ||
      (Boolean(this.isValueEqual) && has(context.selection, value, this.equal));
    if (!selected) {
      const rival = this.rivals(value).find((other) => has(context.selection, other, this.equal)
      );
      if (rival !== undefined && this.conflictPolicy === 'disable')
        off('conflict', this.text('incompatible', this.labelOf(rival)));
      if (this.exclusiveBehavior === 'disable-others') {
        const only = context.selection.find((v) => this.field(v, 'exclusive'));
        if (only !== undefined)
          off('exclusive', this.text('incompatible', this.labelOf(only)));
      }
      const missing = toList(record?.requires).find(
        (v) => !has(context.selection, v, this.equal)
      );
      if (missing !== undefined && this.requiresPolicy === 'block')
        off('requires', this.text('requires', this.labelOf(missing)));
      if (this.multiple &&
        this.maxSelected > 0 &&
        context.selection.length >= this.maxSelected)
        off('limit', this.text('maxReached', this.maxSelected));
    }
  }

  /** Applies the disabled and hidden overrides set through the API. */
  private applyApiOverrides(value: unknown, off: (source: string, reason?: unknown) => void, state: WarSelectOptionAvailability) {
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
  }

  /** Writes the merged state of every option into the items. @exception default-path */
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


  /** Drops hidden options from the listed ones. @exception default-path */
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
}
