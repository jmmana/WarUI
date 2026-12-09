import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F12',
  'Telemetry-free diagnostics',
  'getDiagnostics and the event log describe the field locally; nothing is sent anywhere.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    buttons: [
      [
        'Diagnostics',
        ([f]) => JSON.stringify(f!.getDiagnostics()).slice(0, 300),
      ],
    ],
    check: { run: ([f]) => JSON.stringify(f!.getDiagnostics()), expect: '{' },
  },
);
