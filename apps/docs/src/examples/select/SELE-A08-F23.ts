import { selectShouldCommit, selectInlineCompletion } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F23',
  'Free-text commit policy and inline autocomplete',
  'Commit on enter, blur or keystroke; complete San F inline.',
  {
    attributes: [['label', 'Free-text commit policy and inline autocomplete']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectShouldCommit('blur', 'enter'),
        selectShouldCommit('keystroke', 'enter'),
        selectInlineCompletion('San F', ['San Francisco']),
      ]),
  },
);
