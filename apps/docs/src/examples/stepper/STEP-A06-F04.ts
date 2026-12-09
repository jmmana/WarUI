import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F04',
  'Keep-Alive Leave Strategy',
  'keep leaves panels in place, so typed text survives.',
  {
    attributes: [['panel-mode', 'keep']],
    setup: ({ s, log, button, el }) => {
      let built = 0;
      s.panelTemplate = ({ step }) => {
        built++;
        const box = el('div');
        box.append(
          el('p', `${step.label} panel`),
          el('input', '', { 'aria-label': step.label! }),
        );
        return box;
      };
      const inputs = () =>
        s.shadowRoot!.querySelectorAll('[data-content] input').length;
      const input = () =>
        s.shadowRoot!.querySelector<HTMLInputElement>(
          '.panel:not([hidden]) input',
        )!;
      s.panelMode = 'keep';
      button('Type and leave', async () => {
        await s.updateComplete;
        input().value = 'typed';
        await s.next();
        await s.updateComplete;
        log(`built ${built}, in the DOM ${inputs()}`);
      });
      button('Come back', async () => {
        await s.back();
        await s.updateComplete;
        log(`value "${input().value}", built ${built}`);
      });
    },
    code: "let built = 0;\ns.panelTemplate = ({ step }) => { built++; const box = el('div'); box.append(el('p', `${step.label} panel`), el('input', '', { 'aria-label': step.label! })); return box; };\nconst inputs = () => s.shadowRoot!.querySelectorAll('[data-content] input').length;\nconst input = () => s.shadowRoot!.querySelector<HTMLInputElement>('.panel:not([hidden]) input')!;\ns.panelMode = 'keep';\nbutton('Type and leave', async () => { await s.updateComplete; input().value = 'typed'; await s.next(); await s.updateComplete; log(`built ${built}, in the DOM ${inputs()}`); });\nbutton('Come back', async () => { await s.back(); await s.updateComplete; log(`value \"${input().value}\", built ${built}`); });",
  },
);
