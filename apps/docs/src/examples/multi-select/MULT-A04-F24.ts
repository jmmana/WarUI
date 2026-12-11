import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F24',
  'Custom option template with highlight data',
  'getMatchInfo returns the tier and ranges a template needs to draw highlights.',
  [],
  {
    setup: (f) => {
      f.setFilter('br');
    },
    actions: [['Match info', (f) => ({ info: f.getMatchInfo('Brazil') })]],
  },
);
