import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F07', {
  title: 'Quick change shortcuts and presets',
  text: 'Preset buttons choose in one click and can be undone.',
  props: { presets: { Cheapest: 'free', Popular: 'team' }, summary: true },
  setup({ element, button }) {
    button('Undo', () => {
      element.undo();
    });
  },
});
