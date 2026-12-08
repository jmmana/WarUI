import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F01', {
  title: 'Image and icon options',
  text: 'Options show images with alternative text, or icons.',
  props: {
    options: [
      { value: 'card', label: 'Card', icon: '💳' },
      { value: 'cash', label: 'Cash', icon: '💶' },
      {
        value: 'logo',
        label: 'Logo',
        image:
          'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="14"/></svg>',
        imageAlt: 'Round logo',
      },
    ],
  },
});
