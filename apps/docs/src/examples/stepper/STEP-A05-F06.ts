import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F06',
  'Configurable Status Icons',
  'status-icons replaces the glyph of a status.',
  {
    setup: ({ s, log, button }) => {
      const markers = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.marker')]
            .map((m) => m.textContent!.replace(/\s+/g, '') || '·')
            .join(' '),
        );
      s.statusIcons = { completed: '★', error: '✗' };
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        markers();
      });
      button('Error', async () => {
        s.updateStep('pay', { error: true });
        await new Promise((done) => setTimeout(done, 60));
        markers();
      });
    },
    code: "const markers = () => log([...s.shadowRoot!.querySelectorAll('.marker')].map((m) => m.textContent!.replace(/\\s+/g, '') || '·').join(' '));\ns.statusIcons = { completed: '★', error: '✗' };\nbutton('Next', async () => { await s.next(); await s.updateComplete; markers(); });\nbutton('Error', async () => { s.updateStep('pay', { error: true }); await new Promise((done) => setTimeout(done, 60)); markers(); });",
  },
);
