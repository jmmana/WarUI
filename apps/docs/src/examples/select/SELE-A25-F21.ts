import { selectThemeSheet } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F21',
  'Shadow DOM styling via CSS parts and tokens',
  'A sheet of tokens and part hooks.',
  {
    attributes: [['label', 'Shadow DOM styling via CSS parts and tokens']],
    options: ['One', 'Two', 'Three'],
    state: () => selectThemeSheet(['trigger', 'listbox'], { radius: '4px' }),
  },
);
