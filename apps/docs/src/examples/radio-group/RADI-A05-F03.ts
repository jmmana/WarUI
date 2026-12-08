import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F03', {
  title: 'Conditional and dependent options',
  text: 'Options follow the parent choice and invalid values clear.',
  props: {
    parent: 'Country',
    options: [
      { value: 'pix', label: 'Pix', when: ['br'] },
      { value: 'pse', label: 'PSE', when: ['co'] },
      { value: 'card', label: 'Card' },
    ],
  },
  setup({ sibling }) {
    sibling('Country', {
      value: 'co',
      options: [
        { value: 'co', label: 'Colombia' },
        { value: 'br', label: 'Brazil' },
      ],
    });
  },
});
