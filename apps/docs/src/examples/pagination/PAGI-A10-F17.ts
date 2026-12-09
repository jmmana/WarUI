import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F17',
  title: 'Unstyled Mode',
  description:
    'unstyled removes the built-in look of the controls and keeps behaviour.',
  expected: 'Style it yourself through ::part.',
  attributes: [
    ['total-items', '95'],
    ['unstyled', true],
  ],
  setup({ doc, element, target }) {
    const style = doc.createElement('style');
    style.textContent = `[data-demo]::part(item) { text-decoration: underline; margin-inline: 4px }`;
    element.dataset.demo = '';
    target.append(style);
  },
});
