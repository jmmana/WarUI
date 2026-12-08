import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A07-F03', {
  title: 'Focus management',
  text: 'Tab lands on the chosen option, focus is visible and leaves freely.',
  props: { value: 'team' },
  setup({ element, button }) {
    button('Focus the group', () => {
      element.focus();
    });
  },
});
