import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F05', {
  title: 'Virtualised long lists',
  text: 'Only a window of a thousand options is in the page.',
  props: {
    virtual: true,
    options: Array.from({ length: 1000 }, (_, i) => ({ value: `${i + 1}` })),
  },
  setup({ element, button }) {
    button('Count rendered', () => element.diagnostics());
  },
});
