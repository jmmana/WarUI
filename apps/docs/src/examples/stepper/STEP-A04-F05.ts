import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F05',
  'Alternative Label Modes',
  'Labels can sit under the markers, carry sublabels, or be hidden in dot mode.',
  {
    setup: ({ s, button }) => {
      s.updateStep('cart', { sublabel: '3 items' });
      button('Below', () => {
        s.variant = 'default';
        s.labelPlacement = 'bottom';
      });
      button('Dots', () => {
        s.variant = 'dot';
      });
      button('Beside', () => {
        s.variant = 'default';
        s.labelPlacement = 'end';
      });
    },
    code: "s.updateStep('cart', { sublabel: '3 items' });\nbutton('Below', () => { s.variant = 'default'; s.labelPlacement = 'bottom'; });\nbutton('Dots', () => { s.variant = 'dot'; });\nbutton('Beside', () => { s.variant = 'default'; s.labelPlacement = 'end'; });",
  },
);
