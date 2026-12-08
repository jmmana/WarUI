import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A07-F12', {
  title: 'Descriptions of change over time',
  text: 'A one-line summary says what changed since the default.',
  props: { defaultValue: 'free' },
  setup({ element, button }) {
    button(
      'describeChanges()',
      () => element.describeChanges() || 'No changes',
    );
  },
});
