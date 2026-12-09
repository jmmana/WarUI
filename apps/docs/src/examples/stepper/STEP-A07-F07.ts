import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F07',
  'Secondary text and adornment slots',
  'sublabel, description, badge and the summary slot add context.',
  {
    setup: ({ s, button, el }) => {
      s.updateStep('cart', {
        sublabel: '3 items',
        badge: 3,
        description: 'Free returns',
      });
      s.append(el('p', 'Order total: 84', { slot: 'summary' }));
      button('Next', () => s.next());
    },
    code: "s.updateStep('cart', { sublabel: '3 items', badge: 3, description: 'Free returns' });\ns.append(el('p', 'Order total: 84', { slot: 'summary' }));\nbutton('Next', () => s.next());",
  },
);
