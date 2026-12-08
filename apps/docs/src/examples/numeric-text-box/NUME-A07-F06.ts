import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A07-F06',
  'Item-level semantics',
  'Position and set size are exposed to assistive technology.',
  {
    fields: [
      [
        ['label', 'Seat'],
        ['aria-posinset', '2'],
        ['aria-setsize', '5'],
        ['value', '1'],
      ],
    ],
    readout: (f) =>
      `aria-posinset=${f[0]!.shadowRoot?.querySelector('input')?.getAttribute('aria-posinset')}, aria-setsize=${f[0]!.shadowRoot?.querySelector('input')?.getAttribute('aria-setsize')}`,
  },
);
