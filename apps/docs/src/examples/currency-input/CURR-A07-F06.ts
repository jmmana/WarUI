import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F06',
  'Live announcements',
  'Committed changes are announced politely.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['announce', true],
      ],
    ],
    readout: ([f]) =>
      f!.shadowRoot!.querySelector('.live')!.textContent!.trim(),
    check: { type: '7', expect: /Value \$7\.00/ },
  },
);
