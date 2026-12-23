import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F08',
  title: 'Reset to Initial Value',
  expected:
    'Both resets restore ["Red"], hide the error and clear touched and dirty. After saving a new baseline, a reset returns to it.',
  markup: [['name', 'colors'], ['max-selected', '1']],
  setup({ form, field, button, show }) {
    const colors = field('Colors', ['Red', 'Green', 'Blue']);
    colors.name = 'colors';
    colors.maxSelected = 1;
    colors.defaultValue = ['Red'];
    colors.value = ['Blue', 'Green'];
    colors.markAsTouched();
    colors.addEventListener('war-statechange', () =>
      show({ value: colors.value, touched: colors.touched, dirty: colors.dirty }),
    );
    const native = button('Native reset', () => {}, 'reset');
    button('reset()', () => colors.reset());
    button('Save as new baseline', () => colors.setInitialValue(colors.value));
    form.append(colors, native);
  },
});
