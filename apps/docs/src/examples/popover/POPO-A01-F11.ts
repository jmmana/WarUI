import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F11',
  'Open and close animation',
  'Choose a transition and a duration, then open the panel.',
  {
    attributes: [['duration', '400']],
    setup: ({ pop, log, button }) => {
      for (const kind of ['fade', 'scale', 'slide', 'none'] as const)
        button(kind, () => {
          pop.transition = kind;
          void pop.show();
          log(`transition ${kind}`);
        });
    },
    code: "for (const kind of ['fade', 'scale', 'slide', 'none'] as const)\n  button(kind, () => { pop.transition = kind; void pop.show(); log(`transition ${kind}`); });",
  },
);
