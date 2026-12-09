import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F16',
  'Responsive Variant Switching (Full to Mobile)',
  'mobile-below switches to the mobile text when narrow.',
  {
    attributes: [['mobile-below', '500']],
    setup: ({ s, log, button }) => {
      for (const width of [360, 700])
        button(`${width}px`, async () => {
          s.style.inlineSize = `${width}px`;
          await new Promise((done) => setTimeout(done, 150));
          log(`${s.shownOrientation}, ${s.shownVariant}`);
        });
    },
    code: 'for (const width of [360, 700]) button(`${width}px`, async () => { s.style.inlineSize = `${width}px`; await new Promise((done) => setTimeout(done, 150)); log(`${s.shownOrientation}, ${s.shownVariant}`); });',
  },
);
