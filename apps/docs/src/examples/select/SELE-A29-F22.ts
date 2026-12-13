import { sanitizeSelectSearch } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F22',
  'Search Input Sanitation: Control and Invisible Characters',
  'Controls, zero-width and bidi overrides are stripped.',
  {
    attributes: [
      ['label', 'Search Input Sanitation: Control and Invisible Characters'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () => `JSON.stringify(sanitizeSelectSearch('a​b‮c'))`,
  },
);
