import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A03-F10', {
  title: 'Responsive layout rules',
  text: 'Below the breakpoint of its own width the group becomes one column.',
  props: { layout: 'grid', columns: 3, breakpoint: 360 },
  setup({ element, button }) {
    button('Narrow', () => {
      element.style.maxInlineSize = element.style.maxInlineSize ? '' : '18rem';
    });
  },
});
