import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A02-F04', {
  title: 'Type-ahead',
  text: 'Typing the start of a label moves to that option.',
  props: { typeahead: true, typeaheadDelay: 700 },
});
