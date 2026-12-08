import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A08-F12', {
  title: 'Token export and strict style policies',
  text: 'Tokens can be exported and no style attributes are rendered.',
  setup({ element, button }) {
    button('Export tokens', () => element.exportTokens());
  },
});
