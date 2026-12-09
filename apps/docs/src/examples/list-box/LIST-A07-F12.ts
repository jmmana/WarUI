import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F12',
  'Descriptions of change over time',
  'The change since the start is described in words.',
  {
    attributes: [
      ['label', 'Changes'],
      ['multiple', true],
      ['value', 'apple'],
      ['change-summary', true],
    ],
    setup: ({ s, log, button }) => {
      button('Swap apple for pear', () => {
        s.deselect('apple');
        s.select('pear');
      });
      button('describeChanges()', () =>
        log(s.describeChanges() || 'no change'),
      );
    },
    code: "button('Swap apple for pear', () => { s.deselect('apple'); s.select('pear'); });\nbutton('describeChanges()', () => log(s.describeChanges() || 'no change'));",
  },
);
