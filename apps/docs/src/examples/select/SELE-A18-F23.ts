import { formatOptionLabel } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F23',
  'Locale-aware option label formatting',
  'Labels are formatted with cached Intl formatters.',
  {
    attributes: [['label', 'Locale-aware option label formatting']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `de: ${formatOptionLabel(1234.5, 'de-DE')}, en: ${formatOptionLabel(1234.5, 'en-US')}`,
  },
);
