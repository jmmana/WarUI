import { selectPlaygroundProject } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F19',
  'Open in online playground',
  'A runnable project with the pinned version.',
  {
    attributes: [['label', 'Open in online playground']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectPlaygroundProject('<war-select></war-select>', '1.0.0'),
      ),
  },
);
