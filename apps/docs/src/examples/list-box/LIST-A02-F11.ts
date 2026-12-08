import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F11',
  'Programmatic selection',
  'select, deselect and scrollToValue change options from code.',
  {
    attributes: [
      ['label', 'From code'],
      ['multiple', true],
      ['visible-rows', '3'],
    ],
    setup: ({ s, button }) => {
      button('select("pear")', () => s.select('pear'));
      button('deselect("pear")', () => s.deselect('pear'));
      button('scrollToValue("peach")', () => s.scrollToValue('peach'));
    },
    code: "button('select(\"pear\")', () => s.select('pear'));\nbutton('deselect(\"pear\")', () => s.deselect('pear'));\nbutton('scrollToValue(\"peach\")', () => s.scrollToValue('peach'));",
  },
);
