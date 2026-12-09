import type { WarTextBox } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F03',
  'Two-way binding shorthand',
  'Typing in either field updates the other, because both mirror the same value.',
  {
    attributes: [['label', 'Left']],
    setup(field) {
      const other = field.cloneNode() as WarTextBox;
      other.setAttribute('label', 'Right');
      field.after(other);
      const link = (from: WarTextBox, to: WarTextBox) =>
        from.addEventListener('war-value-change', (event) => {
          to.setValue((event as CustomEvent<{ value: string }>).detail.value);
        });
      link(field, other);
      link(other, field);
    },
  },
);
