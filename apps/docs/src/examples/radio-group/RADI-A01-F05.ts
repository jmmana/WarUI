import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A01-F05', {
  title: 'Read-only mode',
  text: 'The choice stays focusable and readable but cannot change.',
  props: { readOnly: true, value: 'team' },
  setup({ element, button }) {
    button('Toggle read-only', () => {
      element.readOnly = !element.readOnly;
    });
  },
});
