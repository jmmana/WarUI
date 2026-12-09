import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A01-F09', {
  title: 'None and clear option',
  text: 'A None option clears the choice and hides when the group is required.',
  props: { clearable: true, noneLabel: 'No plan', value: 'team' },
  setup({ element, button }) {
    button('Toggle required', () => {
      element.required = !element.required;
    });
  },
});
