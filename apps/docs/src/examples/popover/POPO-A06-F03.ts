import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F03',
  'Dark, light and inverted modes',
  'Inverted swaps surface and text colours.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      for (const value of ['default', 'inverted'] as const)
        button(value, () => {
          pop.tone = value;
          void pop.show();
        });
    },
    code: "for (const value of ['default', 'inverted'] as const) button(value, () => { pop.tone = value; void pop.show(); });",
  },
);
