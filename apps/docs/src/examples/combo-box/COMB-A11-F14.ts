import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F14',
  'Infinite Loading with Remote Paging',
  'Remote pages are appended as you scroll.',
  [
    ['infinite-scroll', true],
    ['popup-max-height', '200'],
  ],
  {
    options: [],
    setup: (box) => {
      box.sourceOptions = { fetchOnFocus: true };
      box.dataSource = ({ offset }) => ({
        items: Array.from({ length: 30 }, (_, i) => `Record ${offset + i + 1}`),
        nextCursor: offset + 30,
      });
    },
  },
);
