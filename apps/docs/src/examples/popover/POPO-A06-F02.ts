import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F02',
  'Severity and status styles',
  'Severity changes the accent and keeps a text icon.',
  {
    attributes: [
      ['icon', '!'],
      ['heading', 'Status'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      for (const value of ['info', 'success', 'warning', 'danger'] as const)
        button(value, () => {
          pop.severity = value;
          void pop.show();
        });
    },
    code: "for (const value of ['info', 'success', 'warning', 'danger'] as const) button(value, () => { pop.severity = value; void pop.show(); });",
  },
);
