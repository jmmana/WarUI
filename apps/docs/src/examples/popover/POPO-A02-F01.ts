import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F01',
  'Placement options',
  'Move the panel around the button.',
  {
    attributes: [['arrow', true]],
    setup: ({ pop, button }) => {
      for (const p of [
        'top',
        'right',
        'bottom',
        'left',
        'top-start',
        'bottom-end',
      ] as const)
        button(p, () => {
          pop.placement = p;
          void pop.show();
        });
    },
    code: "for (const p of ['top', 'right', 'bottom', 'left', 'top-start', 'bottom-end'] as const)\n  button(p, () => { pop.placement = p; void pop.show(); });",
  },
);
