import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F08', {
  title: 'Cross-field consistency',
  text: 'Two linked groups may not hold the same value.',
  props: { exclusive: 'Primary', showError: 'always', label: 'Backup' },
  setup({ sibling }) {
    sibling('Primary', { value: 'team' });
  },
});
