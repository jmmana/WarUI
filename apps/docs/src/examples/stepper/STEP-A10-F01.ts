import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F01',
  'Default Theme via CSS Custom Properties',
  'Tokens set marker size, connector and radius.',
  {
    setup: ({ s, log, button }) => {
      const set = (n: string, v: string) => {
        s.style.setProperty(n, v);
        log(`${n}: ${v}`);
      };
      button('Bigger markers', () =>
        set('--war-stepper-marker-size', '2.75rem'),
      );
      button('Square markers', () => set('--war-stepper-marker-radius', '6px'));
      button('Thick connector', () =>
        set('--war-stepper-connector-size', '6px'),
      );
    },
    code: "const set = (n: string, v: string) => { s.style.setProperty(n, v); log(`${n}: ${v}`); };\nbutton('Bigger markers', () => set('--war-stepper-marker-size', '2.75rem'));\nbutton('Square markers', () => set('--war-stepper-marker-radius', '6px'));\nbutton('Thick connector', () => set('--war-stepper-connector-size', '6px'));",
  },
);
