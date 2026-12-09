import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F06', {
  title: 'Linked groups and cascades',
  text: 'Changing the parent group clears a dependant that no longer fits.',
  props: {
    label: 'Model',
    parent: 'Brand',
    options: [
      { value: 'a1', label: 'A1', when: ['a'] },
      { value: 'b1', label: 'B1', when: ['b'] },
    ],
  },
  setup({ sibling }) {
    sibling('Brand', {
      value: 'a',
      options: [
        { value: 'a', label: 'Acme' },
        { value: 'b', label: 'Bolt' },
      ],
    });
  },
});
