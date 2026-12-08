import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A01-F07', {
  title: 'Option groups and headings',
  text: 'Options are listed under headings that collapse.',
  props: {
    options: [
      { value: 'std', label: 'Standard', group: 'Economy' },
      { value: 'exp', label: 'Express', group: 'Fast' },
      { value: 'day', label: 'Same day', group: 'Fast' },
    ],
  },
});
