import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F08', {
  title: 'Typed API and events',
  text: 'Options, state and event details are fully typed.',
  setup({ element, button, watch }) {
    watch('war-change');
    button('getState()', () => element.getState());
  },
});
