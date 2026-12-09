import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F08',
  'Deferred Async Step Content Loading',
  'Content is fetched when the step first opens.',
  {
    attributes: [['panel-mode', 'lazy']],
    setup: ({ s, log, button, el }) => {
      s.panelTemplate = ({ step }) => {
        const p = el('p', 'Loading…');
        log(`fetch ${step.id}`);
        setTimeout(() => {
          p.textContent = `${step.label} ready`;
        }, 300);
        return p;
      };
      button('Next', () => s.next());
    },
    code: "s.panelTemplate = ({ step }) => { const p = el('p', 'Loading…'); log(`fetch ${step.id}`); setTimeout(() => { p.textContent = `${step.label} ready`; }, 300); return p; };\nbutton('Next', () => s.next());",
  },
);
