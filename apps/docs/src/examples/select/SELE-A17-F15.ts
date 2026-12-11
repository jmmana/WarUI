import { selectMergeClasses } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F15',
  'Utility-first CSS compatibility',
  'The class-merge helper lets later utilities win.',
  {
    attributes: [['label', 'Utility-first CSS compatibility']],
    options: ['One', 'Two', 'Three'],
    state: () => selectMergeClasses('px-2 py-1 ring', 'px-6'),
  },
);
