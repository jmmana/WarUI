import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F01',
  'Rendering cost and frame budget',
  'diagnostics() reports the positioning time against a 16 ms frame.',
  {
    setup: ({ pop, log }) => {
      pop.addEventListener('war-after-open', () => {
        const { positionMs, renders } = pop.diagnostics();
        log(
          `position ${positionMs.toFixed(1)} ms of 16 ms, renders ${renders}`,
        );
      });
    },
    code: "pop.addEventListener('war-after-open', () => {\n  const { positionMs, renders } = pop.diagnostics();\n  log(`position ${positionMs.toFixed(1)} ms of 16 ms, renders ${renders}`);\n});",
  },
);
