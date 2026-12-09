import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F09',
  'Template precedence: global, per-step and state-specific',
  'A step template wins over a state template, which wins over the global one.',
  {
    setup: ({ s, log, button }) => {
      const marks = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.marker')]
            .map((m) => m.textContent!.trim())
            .join(' '),
        );
      button('Global', async () => {
        s.indicatorTemplate = () => 'G';
        await s.updateComplete;
        marks();
      });
      button('+ state', async () => {
        s.stateTemplates = { active: () => 'A' };
        await s.updateComplete;
        marks();
      });
      button('+ per step', async () => {
        s.updateStep('cart', { template: () => 'S' });
        await new Promise((done) => setTimeout(done, 60));
        marks();
      });
    },
    code: "const marks = () => log([...s.shadowRoot!.querySelectorAll('.marker')].map((m) => m.textContent!.trim()).join(' '));\nbutton('Global', async () => { s.indicatorTemplate = () => 'G'; await s.updateComplete; marks(); });\nbutton('+ state', async () => { s.stateTemplates = { active: () => 'A' }; await s.updateComplete; marks(); });\nbutton('+ per step', async () => { s.updateStep('cart', { template: () => 'S' }); await new Promise((done) => setTimeout(done, 60)); marks(); });",
  },
);
