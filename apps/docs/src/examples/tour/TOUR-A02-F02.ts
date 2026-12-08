import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F02',
  'Popover placement and flipping',
  'The card takes any side and flips when there is no room.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      for (const placement of ['top', 'bottom', 'start', 'end'] as const)
        button(placement, async () => {
          s.steps = s.steps.map((step) => ({ ...step, placement }));
          await s.updateComplete;
          s.position();
          log(`asked ${placement}, placed ${s.getGeometry().side}`);
        });
    },
    code: "show();\nfor (const placement of ['top', 'bottom', 'start', 'end'] as const)\n  button(placement, async () => { s.steps = s.steps.map((step) => ({ ...step, placement })); await s.updateComplete; s.position(); log(`asked ${placement}, placed ${s.getGeometry().side}`); });",
  },
);
