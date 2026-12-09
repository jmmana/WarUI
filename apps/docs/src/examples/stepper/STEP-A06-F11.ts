import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F11',
  'Container Height Animation',
  'The panel area eases between the heights of steps.',
  {
    setup: ({ s, log, button, el }) => {
      s.panelTemplate = ({ index }) =>
        el('div', 'line\n'.repeat(1 + index * 3), { style: 'white-space:pre' });
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        const area = s.shadowRoot!.querySelector<HTMLElement>('.panels')!;
        log(
          `${getComputedStyle(area).transitionProperty}: ${Math.round(area.getBoundingClientRect().height)}px`,
        );
      });
    },
    code: "s.panelTemplate = ({ index }) => el('div', 'line\\n'.repeat(1 + index * 3), { style: 'white-space:pre' });\nbutton('Next', async () => { await s.next(); await s.updateComplete; const area = s.shadowRoot!.querySelector<HTMLElement>('.panels')!; log(`${getComputedStyle(area).transitionProperty}: ${Math.round(area.getBoundingClientRect().height)}px`); });",
  },
);
