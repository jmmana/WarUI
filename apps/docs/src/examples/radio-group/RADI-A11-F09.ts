import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F09', {
  title: 'Resize and container responsiveness',
  text: 'A narrow container drops descriptions; a hidden one does no work.',
  props: { breakpoint: 360 },
  setup({ element, button }) {
    button('Narrow or wide', () => {
      element.style.maxInlineSize = element.style.maxInlineSize ? '' : '16rem';
    });
  },
});
