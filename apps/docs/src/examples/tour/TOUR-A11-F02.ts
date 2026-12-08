import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F02',
  'Large data sets',
  'With hundreds of steps the dot row gives way to a count, keeping navigation and text correct.',
  {
    setup: ({ s, log, button, show }) => {
      s.steps = Array.from({ length: 500 }, (_, i) => ({
        id: `s${i}`,
        title: `Step number ${i + 1}`,
      }));
      s.progress = 'dots';
      show();
      button('Jump to 400', () => {
        s.goTo(399);
        log(`${s.visibleSteps.length} steps, ${s.asText().length} text lines`);
      });
      button('Dots up to 600', () => (s.maxDots = 600));
    },
    code: "s.steps = Array.from({ length: 500 }, (_, i) => ({ id: `s${i}`, title: `Step number ${i + 1}` }));\ns.progress = 'dots';\nshow();\nbutton('Jump to 400', () => { s.goTo(399); log(`${s.visibleSteps.length} steps, ${s.asText().length} text lines`); });\nbutton('Dots up to 600', () => (s.maxDots = 600));",
  },
);
