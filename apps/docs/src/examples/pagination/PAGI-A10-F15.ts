import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F15',
  title: 'Scoped and Nested Theme Overrides',
  description: 'Tokens on an ancestor scope the theme to its subtree.',
  expected: 'The pager takes the accent of its wrapper.',
  attributes: [['total-items', '95']],
  setup({ doc, element }) {
    const wrapper = doc.createElement('section');
    wrapper.style.setProperty('--war-pagination-accent', '#9d174d');
    wrapper.style.setProperty('--war-pagination-radius', '999px');
    element.before(wrapper);
    wrapper.append(element);
  },
});
