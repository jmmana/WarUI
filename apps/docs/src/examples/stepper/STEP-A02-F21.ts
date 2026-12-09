import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F21',
  'Keyboard Navigation, Focus and Announcement Policy',
  'Arrows move between headers, focus-target moves focus after a change and changes are announced.',
  {
    setup: ({ s, log, button }) => {
      s.focusTarget = 'panel';
      s.on('announce', (event) => log(`announced: ${event.detail.message}`));
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        await new Promise((done) => setTimeout(done, 40));
        log(
          `focus: ${(s.shadowRoot!.activeElement as HTMLElement | null)?.dataset.panel}`,
        );
      });
    },
    code: "s.focusTarget = 'panel';\ns.on('announce', (event) => log(`announced: ${event.detail.message}`));\nbutton('Next', async () => { await s.next(); await s.updateComplete; await new Promise((done) => setTimeout(done, 40)); log(`focus: ${(s.shadowRoot!.activeElement as HTMLElement | null)?.dataset.panel}`); });",
  },
);
