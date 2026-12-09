import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F06',
  'Custom action bar template with exposed actions',
  'actionsTemplate receives next, back and goTo.',
  {
    setup: ({ s, log, button, el }) => {
      s.actionsTemplate = ({ next, goTo, index, count }) => {
        const bar = el('div');
        const a = el('button', `Continue (${index + 1}/${count})`, {
          type: 'button',
        });
        a.addEventListener('click', next);
        const b = el('button', 'Jump to review', { type: 'button' });
        b.addEventListener('click', () => goTo('review'));
        bar.append(a, b);
        return bar;
      };
      button('Press Continue', async () => {
        await s.updateComplete;
        s.shadowRoot!.querySelector<HTMLElement>('.panels button')!.click();
        await new Promise((done) => setTimeout(done, 40));
        log(s.getState().id);
      });
    },
    code: "s.actionsTemplate = ({ next, goTo, index, count }) => { const bar = el('div'); const a = el('button', `Continue (${index + 1}/${count})`, { type: 'button' }); a.addEventListener('click', next); const b = el('button', 'Jump to review', { type: 'button' }); b.addEventListener('click', () => goTo('review')); bar.append(a, b); return bar; };\nbutton('Press Continue', async () => { await s.updateComplete; s.shadowRoot!.querySelector<HTMLElement>('.panels button')!.click(); await new Promise((done) => setTimeout(done, 40)); log(s.getState().id); });",
  },
);
