export type FormLibrary =
  'react-hook-form' | 'angular-forms' | 'vee-validate' | 'plain';

/** Recipes for the usual form libraries; each is a few lines, no glue code. */
export const currencyFormRecipes: Record<FormLibrary, string> = {
  plain: `import { bindCurrencyForm } from '@warlockcode/warui';

const binding = bindCurrencyForm(field, {
  onChange: (money) => (state.total = money),
  onBlur: () => (state.touched = true),
});
binding.dirty; // true after the amount differs from the first one
binding.reset();`,
  'react-hook-form': `<Controller
  name="order.total"
  control={control}
  render={({ field, fieldState }) => (
    <WarCurrencyInput
      label="Total"
      money={field.value}
      onWarChange={(e) => field.onChange(e.currentTarget.money)}
      onBlur={field.onBlur}
      invalid={!!fieldState.error}
    />
  )}
/>`,
  'angular-forms': `// order = new FormGroup({ total: new FormControl<Money | null>(null) })
<war-currency-input-angular label="Total" formControlName="total" />
// total.dirty, total.touched and total.value (a { amount, currency } object) work as usual.`,
  'vee-validate': `const { value, errorMessage, handleBlur, meta } = useField<Money | null>('order.total');
<WarCurrencyInput
  label="Total"
  :money="value"
  @war-change="value = $event.target.money"
  @blur="handleBlur"
  :error="errorMessage"
/>
<!-- meta.dirty and meta.touched follow the field -->`,
};
