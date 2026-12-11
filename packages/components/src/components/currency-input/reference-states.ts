import type { WarCurrencyInput } from './war-currency-input.js';

export interface WarCurrencyReferenceState {
  id: string;
  label: string;
  /** Properties to set on a fresh `<war-currency-input>`. */
  props: Partial<
    Pick<
      WarCurrencyInput,
      | 'value'
      | 'currency'
      | 'size'
      | 'disabled'
      | 'readonly'
      | 'required'
      | 'invalid'
      | 'error'
      | 'loading'
      | 'description'
      | 'currencySelector'
      | 'calculator'
      | 'signToggle'
      | 'allowNegative'
    >
  >;
}

/** Every state a screenshot or accessibility check should cover. */
export const referenceStates: readonly WarCurrencyReferenceState[] = [
  { id: 'empty', label: 'Empty', props: {} },
  { id: 'filled', label: 'Filled', props: { value: 1234.5 } },
  {
    id: 'negative',
    label: 'Negative',
    props: { value: -42.1, allowNegative: true },
  },
  { id: 'small', label: 'Small', props: { value: 12, size: 'sm' } },
  { id: 'large', label: 'Large', props: { value: 12, size: 'lg' } },
  { id: 'required', label: 'Required', props: { required: true } },
  {
    id: 'description',
    label: 'With description',
    props: { description: 'Including tax' },
  },
  {
    id: 'invalid',
    label: 'Invalid',
    props: { invalid: true, error: 'Enter an amount above zero', value: 0 },
  },
  { id: 'disabled', label: 'Disabled', props: { disabled: true, value: 10 } },
  { id: 'readonly', label: 'Read only', props: { readonly: true, value: 10 } },
  { id: 'loading', label: 'Loading', props: { loading: true, value: 10 } },
  { id: 'yen', label: 'No decimals', props: { currency: 'JPY', value: 5000 } },
  {
    id: 'tools',
    label: 'Selector, sign and calculator',
    props: {
      currencySelector: true,
      signToggle: true,
      calculator: true,
      value: 99,
    },
  },
];

export const referenceThemes = ['light', 'dark'] as const;
export const referenceDirections = ['ltr', 'rtl'] as const;

/** Builds one field per state; the caller appends them inside a themed region. */
export function createReferenceFields(
  doc: Document,
  options: {
    locale?: string;
    states?: readonly WarCurrencyReferenceState[];
  } = {},
): WarCurrencyInput[] {
  return (options.states ?? referenceStates).map((state) => {
    const field = doc.createElement('war-currency-input');
    field.setAttribute('data-state', state.id);
    Object.assign(
      field,
      { label: state.label, locale: options.locale ?? 'en-US' },
      state.props,
    );
    return field;
  });
}
