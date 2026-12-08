import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F10', {
  title: 'Test hooks and stable selectors',
  text: 'Parts carry test ids, a state snapshot and a local event log.',
  setup({ element, button }) {
    button('Snapshot', () => element.getState());
    button('Event log', () => element.getEventLog());
    button('Remove hooks', () => {
      element.testId = '';
    });
  },
});
