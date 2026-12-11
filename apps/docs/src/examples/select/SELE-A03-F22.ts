import { selectGroupTags } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F22',
  'Grouped tag display by option group',
  'Group captions or collapsed counts for chips.',
  {
    attributes: [['label', 'Grouped tag display by option group']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectGroupTags(
          [
            { label: 'Red', group: 'Color' },
            { label: 'Blue', group: 'Color' },
            { label: 'S', group: 'Size' },
          ],
          'caption',
        ),
        selectGroupTags(
          [
            { label: 'Red', group: 'Color' },
            { label: 'S', group: 'Size' },
          ],
          'collapsed',
        ),
      ]),
  },
);
