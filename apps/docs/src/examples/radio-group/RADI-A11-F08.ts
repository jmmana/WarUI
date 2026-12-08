import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F08', {
  title: 'Empty, loading and invalid data states',
  text: 'Every state has content and invalid entries are ignored.',
  setup({ element, button }) {
    button('Empty', () => {
      element.options = [];
    });
    button('Loading', () => {
      element.loading = !element.loading;
    });
    button('Error', () => {
      element.errorState = element.errorState ? '' : 'Service unavailable';
    });
  },
});
