import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F15',
  'Responsive Orientation Switching',
  'vertical-below turns the stepper vertical when it is narrow.',
  {
    attributes: [['vertical-below', '500']],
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
