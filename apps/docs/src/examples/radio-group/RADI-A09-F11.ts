import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F11', {
  title: 'Pseudo-locale and layout testing',
  text: 'Accented, longer text exposes clipping and untranslated strings.',
  props: { pseudoLocale: true, clearable: true },
});
