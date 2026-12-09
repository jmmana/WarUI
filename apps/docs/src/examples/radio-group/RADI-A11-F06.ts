import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F06', {
  title: 'Lazy loading of features',
  text: 'Token tools are fetched only when first used.',
  setup({ element, button }) {
    button('Load token tools', async () =>
      Object.keys(await element.exportTokens()),
    );
  },
});
