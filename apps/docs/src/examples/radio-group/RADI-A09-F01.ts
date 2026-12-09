import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F01', {
  title: 'Right-to-left mirroring',
  text: 'Layout and arrow keys follow the direction.',
  props: { orientation: 'horizontal' },
  setup({ element, button }) {
    button('Toggle direction', () => {
      element.dir = element.dir === 'rtl' ? 'ltr' : 'rtl';
    });
  },
});
