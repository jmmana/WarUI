import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F12',
  'Descriptions of change over time',
  'Change the content and ask for the summary; it is also spoken.',
  {
    attributes: [
      ['announce', 'polite'],
      ['content', '2 items'],
    ],
    setup: ({ pop, log, button }) => {
      let items = 2;
      button('Add item', () => {
        pop.content = `${++items} items`;
      });
      button('describeChanges()', () => log(pop.describeChanges()));
    },
    code: "let items = 2;\nbutton('Add item', () => { pop.content = `${++items} items`; });\nbutton('describeChanges()', () => log(pop.describeChanges()));",
  },
);
