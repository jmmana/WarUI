import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F07', {
  title: 'Plural-aware messages',
  text: 'Stock messages choose the plural form of the language.',
  props: {
    options: [
      { value: 'a', label: 'One', availability: 1 },
      { value: 'b', label: 'Many', availability: 5 },
      { value: 'c', label: 'None', availability: 0 },
    ],
  },
});
