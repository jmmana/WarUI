import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A01-F10', {
  title: 'Option templates',
  text: 'A template function draws each option from its data.',
  props: {
    itemTemplate: (option, state) =>
      `${state.checked ? '★' : '☆'} ${option.label ?? option.value}`,
  },
});
