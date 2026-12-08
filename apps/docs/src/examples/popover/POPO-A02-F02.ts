import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F02',
  'Flip and shift on collision',
  'Scroll so the button touches an edge: the panel flips and shifts to stay visible. Compare with both rules off.',
  {
    attributes: [
      ['placement', 'top'],
      ['collision-padding', '12'],
    ],
    setup: ({ pop, log, button }) => {
      button('Toggle flip and shift', () => {
        pop.flip = !pop.flip;
        pop.shift = !pop.shift;
        log(`flip ${pop.flip}, shift ${pop.shift}`);
      });
    },
    code: "button('Toggle flip and shift', () => {\n  pop.flip = !pop.flip; pop.shift = !pop.shift;\n  log(`flip ${pop.flip}, shift ${pop.shift}`);\n});",
  },
);
