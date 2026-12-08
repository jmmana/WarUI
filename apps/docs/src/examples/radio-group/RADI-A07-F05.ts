import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A07-F05', {
  title: 'Data as text alternative',
  text: 'All options and the choice are available as text.',
  props: { textAlternative: 'visible', value: 'team' },
  setup({ element, button }) {
    button('describe()', () => element.describe());
  },
});
