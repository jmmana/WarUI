import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F03',
  'Lazy Rendering on First Visit',
  'panel-mode="lazy" builds a panel only when first visited.',
  {
    attributes: [['panel-mode', 'lazy']],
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
      s.panelMode = 'lazy';
      button('Built so far', async () => {
        await s.updateComplete;
        log(`built ${built}`);
      });
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        log(`built ${built}`);
      });
    },
    code: "let built = 0;\ns.panelTemplate = ({ step }) => { built++; const box = el('div'); box.append(el('p', `${step.label} panel`), el('input', '', { 'aria-label': step.label! })); return box; };\nconst inputs = () => s.shadowRoot!.querySelectorAll('[data-content] input').length;\nconst input = () => s.shadowRoot!.querySelector<HTMLInputElement>('.panel:not([hidden]) input')!;\ns.panelMode = 'lazy';\nbutton('Built so far', async () => { await s.updateComplete; log(`built ${built}`); });\nbutton('Next', async () => { await s.next(); await s.updateComplete; log(`built ${built}`); });",
  },
);
