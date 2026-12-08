import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A02-F06', {
  title: 'Deselecting by clicking again',
  text: 'Clicking the chosen option clears it and names the cause.',
  props: { allowDeselect: true, value: 'team' },
  setup({ watch }) {
    watch('war-change');
  },
});
