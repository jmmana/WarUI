import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F06', {
  title: 'Option with embedded content',
  text: 'Extra content opens under the chosen option only.',
  props: {
    options: [
      {
        value: 'card',
        label: 'Card',
        content: 'Visa and Mastercard accepted.',
      },
      { value: 'bank', label: 'Bank', content: 'Takes two working days.' },
    ],
  },
});
