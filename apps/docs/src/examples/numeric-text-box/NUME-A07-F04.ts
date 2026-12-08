import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A07-F04',
  'Screen-reader announcements',
  'Each change is announced politely or assertively.',
  {
    fields: [
      [
        ['label', 'Announced'],
        ['announce', true],
        ['announce-level', 'polite'],
        ['show-spinners', true],
        ['value', '1'],
      ],
    ],
    readout: (f) =>
      `announced: ${f[0]!.shadowRoot?.querySelector('[aria-live], [role=status]')?.textContent?.trim() || 'step the value'}`,
  },
);
