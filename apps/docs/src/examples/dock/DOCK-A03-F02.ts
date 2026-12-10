import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F02',
  'Tab strip position',
  'The strip can sit on any edge of the group; left and right follow the reading direction.',
  {
    setup: ({ s, log, button }) => {
      for (const position of ['top', 'bottom', 'left', 'right'] as const)
        button(position, () => {
          s.tabPosition = position;
          log(`tabPosition: ${position}`);
        });
    },
    code: "for (const position of ['top', 'bottom', 'left', 'right'] as const)\n  button(position, () => {\n    s.tabPosition = position;\n    log(`tabPosition: ${position}`);\n  });",
  },
);
