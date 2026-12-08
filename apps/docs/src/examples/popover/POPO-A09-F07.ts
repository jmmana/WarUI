import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F07',
  'Plural-aware messages',
  'The message changes form with the count.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      let count = 0;
      pop.template = (data, format) =>
        format.plural(data as number, {
          one: '# file selected',
          other: '# files selected',
        });
      pop.data = count;
      button('Add', () => {
        pop.data = ++count;
        void pop.show();
      });
    },
    code: "let count = 0;\npop.template = (data, format) => format.plural(data as number, { one: '# file selected', other: '# files selected' });\npop.data = count;\nbutton('Add', () => { pop.data = ++count; void pop.show(); });",
  },
);
