/** One event through which the user's choice reaches a wrapper's value binding. */
export interface ValueSource {
  event: string;
  /** The key of the event detail that carries the new value. */
  key: string;
  /** The element property the bound value is written to. */
  property: string;
  /** Only while this boolean property of the element is `is`. */
  flag?: { name: string; is: boolean };
}

const source = (
  event: string,
  key = 'value',
  property = 'value',
): ValueSource => ({ event, key, property });
const menu = [source('war-change')];

/**
 * Elements whose value is not reported by the default (`war-change` with the
 * value read from the element). The menu family keeps that event, but its `open`
 * model hides it from the Blazor value binding unless listed here.
 */
export const valueBindings: Readonly<Record<string, readonly ValueSource[]>> = {
  'war-chip-group': [source('war-selection-change')],
  // The detail carries the colour in the element's format; its `value` property does not follow the user.
  'war-color-picker': [source('valueChange')],
  'war-date-time-picker': [source('war-value-change')],
  // Form associated, but it raises no `war-change`: a pick, a clear and a mode switch raise this.
  'war-month-year-picker': [source('war-value-change')],
  'war-tree-view': [
    {
      ...source('war-selection-change', 'selectedKeys', 'selectedKeys'),
      flag: { name: 'checkboxes', is: false },
    },
    {
      ...source('war-check-change', 'checkedKeys', 'checkedKeys'),
      flag: { name: 'checkboxes', is: true },
    },
  ],
  'war-context-menu': menu,
  'war-dropdown': menu,
  'war-dropdown-button': menu,
  'war-split-button': menu,
};

/** Form values that are neither text nor a list: the type a form writes and receives. */
export const boundValueTypes: Readonly<Record<string, string>> = {
  'war-month-year-picker': 'WarMonthYearPickerValueInput',
};

/**
 * Elements bound after their wrappers had published `value`: Vue keeps that prop
 * beside `v-model`, and React, whose callback already had the pick, is left as it was.
 */
export const addedBindingTags: ReadonlySet<string> = new Set(['war-month-year-picker']);

/** An element whose form value is a state; its `value` is only what gets submitted. */
export interface StateBinding {
  /** The element property that holds the form value, also its key in `war-change`. */
  property: 'checked' | 'pressed' | 'state';
  type: string;
  /** What a form's write becomes; `value` is what the form wrote. */
  write: string;
  /**
   * For elements with a `required` input: true when the form's `value` does not
   * satisfy it.
   */
  missing?: string;
}

const toggle = (property: 'checked' | 'pressed'): StateBinding => ({ property, type: 'boolean', write: 'value === true' });
// Like Angular's own `required` on a native checkbox: only "on" satisfies it.
const requiredToggle: StateBinding = { ...toggle('checked'), missing: 'value !== true' };

export const stateBindings: Readonly<Record<string, StateBinding>> = {
  'war-checkbox': requiredToggle,
  'war-switch': requiredToggle,
  'war-toggle-button': toggle('pressed'),
  'war-tri-state-checkbox': {
    property: 'state',
    type: "'unchecked' | 'indeterminate' | 'checked'",
    write: "value ?? 'unchecked'",
    missing: "value !== 'checked' && !(this.allowIndeterminateAsValid() === true && value === 'indeterminate')",
  },
};

/** Elements whose `value` is only what a form submits: the user never changes it. */
export const submitValueTags: ReadonlySet<string> = new Set([
  'war-button',
  'war-card',
  'war-icon-button',
]);

/** Elements whose `war-change` comes with every keystroke, and whose React value the wrapper puts back. */
export const keystrokeChangeTags: ReadonlySet<string> = new Set(['war-pin-input', 'war-text-area']);

/**
 * Text fields that report every keystroke and take any `value` written to them:
 * their Vue wrapper leaves out an app's answer that is older than what was typed.
 */
export const lateEchoTags: ReadonlySet<string> = new Set(['war-code-editor', 'war-pin-input', 'war-text-area']);

/** What a wrapper writes to `answerWait`: a framework answers a controlled field after its event. */
export const FRAMEWORK_ANSWER_WAIT_MS = 100;

/** The expression a wrapper writes to `name`, with the wrapper's own default. */
export function formatWrapperDefault(name: string, own: string): string {
  return name === 'answerWait' ? `${own} ?? ${FRAMEWORK_ANSWER_WAIT_MS}` : own;
}

/**
 * Text fields whose Angular and Vue bindings read the event while the user types.
 * A controlled field's `value` is still the app's old one at that moment, so the
 * new text is only in `detail.value`.
 */
const typedValueSources: Readonly<Record<string, readonly ValueSource[]>> = {
  'war-text-box': [source('war-value-change')],
  'war-masked-input': [source('war-value-change')],
  'war-markdown-editor': [source('war-change')],
  'war-rich-text-editor': [source('war-change')],
};

/** The sources only the Angular and Vue value bindings add. */
export function listTypedSources(tag: string): readonly ValueSource[] {
  return typedValueSources[tag] ?? [];
}

/** The sources the Angular, Vue and React wrappers add to their `war-change` handling. */
export function listOwnValueSources(tag: string): readonly ValueSource[] {
  return (valueBindings[tag] ?? []).filter(
    ({ event }) => event !== 'war-change',
  );
}

/** Says whether `value` is only a wrapper name for other element properties. */
export function isMappedValue(tag: string): boolean {
  return (valueBindings[tag] ?? []).some(
    ({ property }) => property !== 'value',
  );
}

/** The expression a wrapper writes to a property that a mapped `value` also feeds. */
export function formatMappedValue(
  tag: string,
  property: string,
  own: string,
  value: string,
  flagValue: (name: string) => string,
  language: 'ts' | 'cs' = 'ts',
): string | undefined {
  const fed = valueBindings[tag]?.find(
    (entry) => entry.property === property && property !== 'value',
  );
  if (!fed?.flag) return undefined;
  const [same, other, none] =
    language === 'cs' ? ['==', '!=', 'null'] : ['===', '!==', 'undefined'];
  const test = `${flagValue(fed.flag.name)} ${fed.flag.is ? same : other} true`;
  return `${own} ?? (${test} ? ${value} : ${none})`;
}
