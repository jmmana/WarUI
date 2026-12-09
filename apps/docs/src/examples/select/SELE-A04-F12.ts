import { normalizeSelectOptions } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

const source = [
  { value: 'ap', label: 'Apple', group: 'Fruit' },
  { value: 'le', label: 'Leek', group: 'Vegetables', disabled: true },
  { value: 'ap', label: 'Apple again', group: 'Fruit' },
];

export default selectDemo(
  'SELE-A04-F12',
  'Normalization Utility (normalizeOptions)',
  'The exported pure normalizeSelectOptions() returns the model the select renders, with warnings as data.',
  {
    attributes: [['label', 'Same source, rendered']],
    props: { options: source },
    setup(element, target) {
      const out = target.ownerDocument.createElement('pre');
      out.setAttribute('aria-label', 'Normalized output');
      const { options, groups, warnings } = normalizeSelectOptions(source);
      out.textContent = JSON.stringify(
        {
          groups,
          options: options.map(({ value, label, disabled, group }) => ({
            value,
            label,
            disabled,
            group,
          })),
          warnings,
        },
        null,
        2,
      );
      target.append(out);
    },
  },
);
