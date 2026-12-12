import { selectValidateOptions } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F10',
  'Dev warning: duplicate or invalid option values',
  'Each problem is reported with its index.',
  {
    attributes: [['label', 'Dev warning: duplicate or invalid option values']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectValidateOptions([
          { value: 'a', label: 'A' },
          { value: 'a', label: '' },
          { value: () => 1, label: 'F' },
        ]),
      ),
  },
);
