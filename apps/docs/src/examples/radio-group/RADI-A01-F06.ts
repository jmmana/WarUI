import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A01-F06', {
  title: 'Default and initial value',
  text: 'Reset restores the default value and raises one event.',
  props: { defaultValue: 'team' },
  setup({ element, button, watch }) {
    watch('war-change');
    button('Reset', () => {
      element.reset();
    });
  },
});
