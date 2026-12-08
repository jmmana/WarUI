import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A07-F07', {
  title: 'Pointer-free alternatives',
  text: 'Choosing, clearing and undoing all work from the keyboard.',
  props: { allowDeselect: true, shortcuts: true, showHints: true },
});
