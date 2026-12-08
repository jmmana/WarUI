import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F10', {
  title: 'Disabled reasons and explanations',
  text: 'A disabled option stays reachable and explains itself.',
  props: {
    options: [
      { value: 'a', label: 'Standard' },
      {
        value: 'b',
        label: 'Priority',
        disabled: true,
        disabledReason: 'Business only',
      },
    ],
  },
});
