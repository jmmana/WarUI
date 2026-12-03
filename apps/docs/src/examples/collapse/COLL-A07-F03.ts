import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A07-F03',
  'Locale number formatting',
  'The amount follows the locale for grouping and decimal marks, without changing the page language.',
  {
    name: 'format-locale',
    label: 'Number locale',
    type: 'select',
    default: 'de-DE',
    options: [
      { value: 'en-US', label: 'English (US)' },
      { value: 'de-DE', label: 'German' },
      { value: 'fr-FR', label: 'French' },
      { value: 'hi-IN', label: 'Hindi (India)' },
      { value: 'xx-bogus!', label: 'Unknown (falls back)' },
    ],
  },
  { amount: '1234567.891' },
  (panel, value) => {
    panel.setAttribute('format-locale', String(value));
  },
);
