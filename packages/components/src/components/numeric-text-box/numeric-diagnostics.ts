/** The fields that diagnostics reads. */
export interface NumericDiagnosable {
  min: number | undefined;
  max: number | undefined;
  step: number;
  decimals: number | undefined;
  locale: string;
  format: string;
  currency: string;
  unit: string;
  integer: boolean;
  errorState: string;
}

/** Named configurations used for visual regression and documentation. */
export const numericReferenceStates: readonly {
  name: string;
  props: Record<string, unknown>;
}[] = [
  { name: 'empty', props: { label: 'Empty' } },
  { name: 'filled', props: { label: 'Filled', value: 42 } },
  {
    name: 'invalid',
    props: { label: 'Invalid', min: 0, clamp: false, value: -1 },
  },
  { name: 'warning', props: { label: 'Warning', warnAbove: 5, value: 9 } },
  {
    name: 'disabled',
    props: { label: 'Disabled', disabled: true, value: 1 },
  },
  {
    name: 'readonly',
    props: { label: 'Read only', readonly: true, value: 1 },
  },
  { name: 'loading', props: { label: 'Loading', loading: true } },
];

/** Configuration problems of a field, in plain language; empty when healthy. */
export function diagnose(o: NumericDiagnosable): string[] {
  const found: string[] = [];
  const { min, max } = o;
  if (typeof min === 'number' && typeof max === 'number' && min > max)
    found.push('min is greater than max.');
  if (!(o.step > 0)) found.push('step must be greater than zero.');
  if (typeof o.decimals === 'number' && (o.decimals < 0 || o.decimals > 20))
    found.push('decimals must be between 0 and 20.');
  if (o.locale) {
    try {
      new Intl.NumberFormat(o.locale);
    } catch {
      found.push(`locale "${o.locale}" is not valid.`);
    }
  }
  if (o.format === 'currency' && !/^[A-Za-z]{3}$/.test(o.currency))
    found.push('currency must be a three-letter code.');
  if (o.format === 'unit' && !o.unit)
    found.push('unit is missing for the unit format.');
  if (o.integer && typeof o.decimals === 'number' && o.decimals > 0)
    found.push('integer conflicts with decimals above zero.');
  if (o.errorState) found.push(`A custom function failed: ${o.errorState}`);
  return found;
}
