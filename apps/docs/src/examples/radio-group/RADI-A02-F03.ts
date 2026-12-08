import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A02-F03', {
  title: 'Space and Enter behaviour',
  text: 'Space selects without scrolling; Enter selects when enabled.',
  props: { enterToSelect: true, selectOnFocus: false },
});
