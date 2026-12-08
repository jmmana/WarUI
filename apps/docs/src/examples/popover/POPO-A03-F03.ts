import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F03',
  'Templates and slots',
  'The template renders the data; change the data and the open panel follows.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      const template = (data: unknown) =>
        `Items in cart: ${String((data as { count: number }).count)}`;
      pop.template = template;
      pop.data = { count: 1 };
      let count = 1;
      button('Add item', () => {
        pop.data = { count: ++count };
      });
    },
    code: "const template = (data: unknown) => `Items in cart: ${String((data as { count: number }).count)}`;\npop.template = template;\npop.data = { count: 1 };\nlet count = 1;\nbutton('Add item', () => { pop.data = { count: ++count }; });",
  },
);
