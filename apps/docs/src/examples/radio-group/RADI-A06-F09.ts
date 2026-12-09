import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F09', {
  title: 'Events and imperative API',
  text: 'Events carry typed details and methods are safe to call.',
  setup({ element, button, watch }) {
    watch('war-change');
    button('focus()', () => {
      element.focus();
    });
  },
});
