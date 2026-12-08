import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F01', {
  title: 'Live option updates',
  text: 'Replacing options keeps the choice and reports a removed one.',
  props: { value: 'business' },
  setup({ element, button, watch }) {
    watch('war-items-change');
    button('Remove Business', () => {
      element.options = element.options?.filter((o) => o.value !== 'business');
    });
  },
});
