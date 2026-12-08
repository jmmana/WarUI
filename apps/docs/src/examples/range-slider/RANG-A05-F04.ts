import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F04',
  'Linked range inputs and sync',
  'Two sliders linked by sync-with show the same range.',
  {
    attributes: [
      ['label', 'Header filter'],
      ['value', '20,80'],
      ['id', 'rs-sync-a'],
      ['sync-with', 'rs-sync-b'],
    ],
    setup: ({ s, button, make }) => {
      make({
        id: 'rs-sync-b',
        label: 'Sidebar filter',
        value: '20,80',
        'sync-with': 'rs-sync-a',
        inputs: '',
      });
      button('setRange(30, 50) on the first', () => s.setRange(30, 50));
    },
    code: "make({ id: 'rs-sync-b', label: 'Sidebar filter', value: '20,80', 'sync-with': 'rs-sync-a', inputs: '' });\nbutton('setRange(30, 50) on the first', () => s.setRange(30, 50));",
  },
);
