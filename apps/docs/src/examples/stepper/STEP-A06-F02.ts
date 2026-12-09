import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F02',
  'Custom Panel Templates and Slots',
  'Panels come from a template function or from your child elements.',
  {
    setup: ({ s, log, button, el }) => {
      s.panelTemplate = ({ step, next }) => {
        const box = el('div');
        const act = el('button', `Done with ${step.label}`, { type: 'button' });
        act.addEventListener('click', next);
        box.append(act);
        return box;
      };
      button('Press the panel button', async () => {
        await s.updateComplete;
        s.shadowRoot!.querySelector<HTMLElement>(
          '.panel:not([hidden]) button',
        )!.click();
        await new Promise((done) => setTimeout(done, 40));
        log(s.getState().id);
      });
    },
    code: "s.panelTemplate = ({ step, next }) => { const box = el('div'); const act = el('button', `Done with ${step.label}`, { type: 'button' }); act.addEventListener('click', next); box.append(act); return box; };\nbutton('Press the panel button', async () => { await s.updateComplete; s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden]) button')!.click(); await new Promise((done) => setTimeout(done, 40)); log(s.getState().id); });",
  },
);
