import { selectInspectState } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F21',
  'Dev-mode state inspector overlay',
  'Open state, highlight, query, filtered count and focus.',
  {
    attributes: [['label', 'Dev-mode state inspector overlay']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectInspectState(
          { isOpen: true, highlightedIndex: 2, inputValue: 'a' },
          10,
          3,
          'input',
        ),
      ),
  },
);
