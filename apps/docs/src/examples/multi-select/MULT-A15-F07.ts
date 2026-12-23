import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F07',
  title: 'Touched, Dirty and Pristine State',
  expected:
    'Leaving the field sets touched; adding a value sets dirty and removing it clears it again. statechange carries the previous and next state.',
  markup: [['dirty-compare', 'set']],
  setup({ form, field, button, select, show }) {
    const letters = field('Letters', ['a', 'b', 'c', 'd']);
    letters.value = ['a', 'b'];
    const state = (previous?: unknown) =>
      show({ touched: letters.touched, dirty: letters.dirty, pristine: letters.pristine, previous });
    letters.addEventListener('war-statechange', (event) =>
      state((event as CustomEvent<{ previous: unknown }>).detail.previous),
    );
    button('Mark touched', () => letters.markAsTouched());
    button('Mark pristine', () => letters.markAsPristine());
    button('Reset', () => letters.reset());
    select('dirtyCompare', ['set', 'order'], (v) => (letters.dirtyCompare = v as 'set' | 'order'));
    button('Reorder', () => (letters.value = [...letters.value].reverse()));
    form.append(letters);
  },
});
