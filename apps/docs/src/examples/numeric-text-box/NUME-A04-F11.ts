import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A04-F11',
  'Rounding and correction feedback',
  'A corrected value is announced politely.',
  {
    fields: [
      [
        ['label', 'Quantity (1 to 10)'],
        ['min', '1'],
        ['max', '10'],
      ],
    ],
    readout: (f) =>
      `announced: ${f[0]!.shadowRoot?.querySelector('[aria-live], [role=status]')?.textContent?.trim() || 'type 25 and press Tab'}`,
  },
);
