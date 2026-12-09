import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A14-F01',
  'Stable Test IDs on Every Component Part',
  'test-id adds a data-testid to every part.',
  [
    ['test-id', 'country'],
    ['clearable', true],
    ['default-value', 'Japan'],
  ],
  {
    actions: [
      [
        'List test ids',
        (box) =>
          [...(box.shadowRoot?.querySelectorAll('[data-testid]') ?? [])]
            .map((n) => n.getAttribute('data-testid'))
            .slice(0, 6),
      ],
    ],
  },
);
