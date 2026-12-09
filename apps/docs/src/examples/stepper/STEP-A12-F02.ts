import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F02',
  'Keep-Alive Policy for Visited Steps',
  'lazy builds on first visit and keeps it.',
  {
    attributes: [['panel-mode', 'lazy']],
    setup: ({ s, log, button, el }) => {
      let built = 0;
      s.panelTemplate = ({ step }) => {
        built++;
        return el('p', step.label!);
      };
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        log(`built ${built}`);
      });
      button('Back', async () => {
        await s.back();
        await s.updateComplete;
        log(`built ${built}`);
      });
    },
    code: "let built = 0;\ns.panelTemplate = ({ step }) => { built++; return el('p', step.label!); };\nbutton('Next', async () => { await s.next(); await s.updateComplete; log(`built ${built}`); });\nbutton('Back', async () => { await s.back(); await s.updateComplete; log(`built ${built}`); });",
  },
);
