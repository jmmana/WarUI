import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A02-F05', {
  title: 'Selection on focus or on confirm',
  text: 'Arrows only move focus until Space or Enter confirms.',
  props: { selectOnFocus: false },
  setup({ element, button, watch }) {
    watch('war-change');
    button('Switch mode', () => {
      element.selectOnFocus = !element.selectOnFocus;
    });
  },
});
