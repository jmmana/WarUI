import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F10',
  'State-Keyed Class Map',
  'stateClasses adds a class for each status.',
  {
    setup: ({ s, log, button }) => {
      s.stateClasses = { active: 'is-now', completed: 'is-done' };
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        log(
          [...s.shadowRoot!.querySelectorAll('[data-header]')]
            .map((n) => n.className.replace('header', '').trim() || '-')
            .join(' | '),
        );
      });
    },
    code: "s.stateClasses = { active: 'is-now', completed: 'is-done' };\nbutton('Next', async () => { await s.next(); await s.updateComplete; log([...s.shadowRoot!.querySelectorAll('[data-header]')].map((n) => n.className.replace('header', '').trim() || '-').join(' | ')); });",
  },
);
