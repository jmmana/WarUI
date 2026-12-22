import type { PropertyDeclarations } from 'lit';
import type { WarSelectContext, WarSelectPredicate, WarSelectGroupState, WarSelectRule } from './select-availability.js';
import { SelectValue } from './select-value.js';


/** Option availability, conflict and dependency properties with their defaults. */
export abstract class SelectAvailabilityProperties extends SelectValue {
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

  /** Sets the availability properties to their defaults. */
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
}
