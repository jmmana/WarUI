import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F01',
  'Active-Only Step Content Rendering',
  'unmount keeps only the active panel content.',
  {
    attributes: [['panel-mode', 'unmount']],
    setup: ({ s, log, button, el }) => {
      let built = 0;
      s.panelTemplate = ({ step }) => {
        built++;
        return el('p', step.label!);
      };
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        log(
          `content nodes: ${s.shadowRoot!.querySelectorAll('[data-content] p').length}, built ${built}`,
        );
      });
    },
    code: "let built = 0;\ns.panelTemplate = ({ step }) => { built++; return el('p', step.label!); };\nbutton('Next', async () => { await s.next(); await s.updateComplete; log(`content nodes: ${s.shadowRoot!.querySelectorAll('[data-content] p').length}, built ${built}`); });",
  },
);
