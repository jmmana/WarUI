import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F11', {
  title: 'Remember last choice',
  text: 'The choice is restored from local storage; sensitive groups are not stored.',
  props: { persistKey: 'warui-docs-radio' },
  setup({ element, button }) {
    button('Forget', () => {
      element.reset();
    });
  },
});
