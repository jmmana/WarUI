import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A02-F12', {
  title: 'Keyboard shortcuts for options',
  text: 'With focus in the group, digits choose the matching option.',
  props: { shortcuts: true, showHints: true },
});
