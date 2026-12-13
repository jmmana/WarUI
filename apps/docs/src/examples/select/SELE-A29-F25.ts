import { duplicateSelectValues } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F25',
  'Security Diagnostics and Strict Development Mode',
  'Development mode reports duplicates and unknown values.',
  {
    attributes: [['label', 'Security Diagnostics and Strict Development Mode']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'duplicates: ' + JSON.stringify(duplicateSelectValues(['x', 'x']))`,
  },
);
