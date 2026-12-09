import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F17',
  'Overflow: Horizontal Scrolling',
  'Many steps scroll sideways instead of squeezing.',
  {
    setup: ({ s, log, button }) => {
      s.steps = Array.from({ length: 14 }, (_, i) => ({
        id: `s${i + 1}`,
        label: `Step ${i + 1}`,
        content: `Content ${i + 1}`,
      }));
      button('Measure', async () => {
        await s.updateComplete;
        const list = s.shadowRoot!.querySelector('ol')!;
        log(`list ${list.scrollWidth}px in ${list.clientWidth}px`);
      });
    },
    code: "s.steps = Array.from({ length: 14 }, (_, i) => ({ id: `s${i + 1}`, label: `Step ${i + 1}`, content: `Content ${i + 1}` }));\nbutton('Measure', async () => { await s.updateComplete; const list = s.shadowRoot!.querySelector('ol')!; log(`list ${list.scrollWidth}px in ${list.clientWidth}px`); });",
  },
);
