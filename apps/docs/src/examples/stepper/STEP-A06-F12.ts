import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F12',
  'Auto-Focus on Panel Entry',
  'focus-target="field" focuses the first field of the new step.',
  {
    attributes: [['focus-target', 'field']],
    setup: ({ s, log, button, el }) => {
      s.panelTemplate = ({ step }) =>
        el('input', '', { 'aria-label': step.label! });
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        await new Promise((done) => setTimeout(done, 40));
        log(
          `focused: ${s.shadowRoot!.activeElement?.getAttribute('aria-label')}`,
        );
      });
    },
    code: "s.panelTemplate = ({ step }) => el('input', '', { 'aria-label': step.label! });\nbutton('Next', async () => { await s.next(); await s.updateComplete; await new Promise((done) => setTimeout(done, 40)); log(`focused: ${s.shadowRoot!.activeElement?.getAttribute('aria-label')}`); });",
  },
);
