import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F12',
  'RTL layout mirroring',
  'In a right-to-left page the input, the clear button and the popup are mirrored.',
  [
    ['dir', 'rtl'],
    ['clearable', true],
    ['value', 'مصر'],
  ],
  { options: ['مصر', 'السعودية', 'المغرب', 'الأردن', 'عُمان'] },
);
