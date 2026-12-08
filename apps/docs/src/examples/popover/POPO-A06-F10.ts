import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F10',
  'Custom shapes and clipped panels',
  'Four panel shapes.',
  {
    attributes: [
      ['content', 'Shape'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      for (const value of [
        'rounded',
        'square',
        'pill',
        'bubble',
        'ticket',
      ] as const)
        button(value, () => {
          pop.shape = value;
          void pop.show();
        });
    },
    code: "for (const value of ['rounded', 'square', 'pill', 'bubble', 'ticket'] as const) button(value, () => { pop.shape = value; void pop.show(); });",
  },
);
