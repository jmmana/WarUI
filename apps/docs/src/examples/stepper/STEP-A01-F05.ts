import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F05',
  'Step Descriptions',
  'description explains a step under its label.',
  {
    attributes: [['orientation', 'vertical']],
    setup: ({ s, button }) => {
      s.orientation = 'vertical';
      s.updateStep('cart', {
        description: 'Check quantities before you continue.',
      });
      s.updateStep('pay', { description: 'We never store the card number.' });
      button('Next', () => s.next());
    },
    code: "s.orientation = 'vertical';\ns.updateStep('cart', { description: 'Check quantities before you continue.' });\ns.updateStep('pay', { description: 'We never store the card number.' });\nbutton('Next', () => s.next());",
  },
);
