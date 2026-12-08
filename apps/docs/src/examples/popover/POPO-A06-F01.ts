import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F01',
  'Surface, border and shadow',
  'Compare elevations and a larger radius.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      pop.style.setProperty('--war-popover-radius', '1rem');
      for (const value of ['default', 'flat', 'raised', 'outline'] as const)
        button(value, () => {
          pop.elevation = value;
          void pop.show();
        });
    },
    code: "pop.style.setProperty('--war-popover-radius', '1rem');\nfor (const value of ['default', 'flat', 'raised', 'outline'] as const) button(value, () => { pop.elevation = value; void pop.show(); });",
  },
);
