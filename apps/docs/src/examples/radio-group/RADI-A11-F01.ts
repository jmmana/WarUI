import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F01', {
  title: 'Rendering cost and frame budget',
  text: 'Many property changes render once.',
  setup({ element, button }) {
    button('Change three properties', async () => {
      const start = performance.now();
      element.label = 'Updated';
      element.hint = 'One render';
      element.value = 'team';
      await element.updateComplete;
      return `${(performance.now() - start).toFixed(1)} ms`;
    });
  },
});
