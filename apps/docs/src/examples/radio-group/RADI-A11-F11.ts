import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F11', {
  title: 'Deterministic output and fake time',
  text: 'A fixed locale and clock make output repeatable.',
  props: { locale: 'en-US', clock: () => 0 },
  setup({ element, button }) {
    button('Event log', () => element.getEventLog());
  },
});
