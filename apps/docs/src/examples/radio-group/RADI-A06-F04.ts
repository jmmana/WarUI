import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F04', {
  title: 'Sorting and ordering',
  text: 'Options sort by label or value with locale rules.',
  setup({ element, button }) {
    for (const sort of ['none', 'label', 'value'] as const)
      button(sort, () => {
        element.sortBy = sort;
      });
  },
});
