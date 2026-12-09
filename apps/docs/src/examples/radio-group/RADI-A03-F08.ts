import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A03-F08', {
  title: 'Inline text and sentence layout',
  text: 'Radios flow inside a sentence.',
  props: { layout: 'inline', label: '' },
  setup({ element }) {
    element.before('Bill me on the ');
    element.after(' plan.');
  },
});
