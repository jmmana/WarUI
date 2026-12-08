import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F03', {
  title: 'Filtering and searching long lists',
  text: 'Search narrows the list and keeps the chosen option visible.',
  props: { searchable: true, value: 'free' },
});
