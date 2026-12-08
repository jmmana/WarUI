import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F06', {
  title: 'Numbering systems and digits',
  text: 'Digits display natively while values stay unchanged.',
  props: {
    locale: 'ar',
    numberingSystem: 'arab',
    shortcuts: true,
    options: [{ value: '1', label: 'Box', quantity: 12 }],
  },
});
