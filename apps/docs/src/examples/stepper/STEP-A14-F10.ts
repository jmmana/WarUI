import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F10',
  'Warning Configuration and Production Stripping',
  'warning-level routes the dev warnings to nothing, console.warn or console.error; suppress hides chosen codes.',
  {
    setup: ({ s, doc, log, button }) => {
      const level = (value: 'silent' | 'warn' | 'error') => () => {
        const broken = doc.createElement('war-stepper');
        broken.debug = true;
        broken.warningLevel = value;
        broken.steps = [
          { id: 'a', label: 'A' },
          { id: 'a', label: 'B' },
        ];
        broken.addEventListener('war-error', (event) =>
          log(`${value}: ${(event as CustomEvent).detail.message}`),
        );
        s.after(broken);
        setTimeout(() => broken.remove(), 500);
      };
      button('silent', level('silent'));
      button('warn', level('warn'));
      button('error', level('error'));
    },
    code: "stepper.debug = true;\nstepper.warningLevel = 'throw';\nstepper.suppress = ['duplicate-id'];",
  },
);
