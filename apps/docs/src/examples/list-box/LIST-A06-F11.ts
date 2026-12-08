import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F11',
  'Ranking and priority list',
  'Rank numbers update as items move.',
  {
    attributes: [
      ['label', 'Priorities'],
      ['preset', 'ranking'],
      ['reorderable', true],
      ['keyboard-alternatives', true],
      ['value', 'cherry'],
    ],
  },
);
