import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A08-F04', {
  title: 'Density and size scales',
  text: 'Density and size are set independently.',
  setup({ element, button }) {
    button('compact', () => {
      element.density = 'compact';
    });
    button('large text', () => {
      element.size = 'lg';
    });
  },
});
