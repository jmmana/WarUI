import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F10', {
  title: 'Analytics-free usage hooks',
  text: 'Usage is counted locally and nothing is sent.',
  setup({ element, button }) {
    button('Stats', () => element.getStats());
    button('Reset stats', () => {
      element.resetStats();
    });
  },
});
