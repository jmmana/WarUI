import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F10',
  title: 'Part-Based Styling Hooks',
  description: 'CSS parts expose nav, item, ellipsis and info.',
  expected: 'A stylesheet outside the shadow root restyles them.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ doc, element, target }) {
    const style = doc.createElement('style');
    style.textContent = `[data-demo]::part(item) { border-style: double; border-width: 4px } [data-demo]::part(info) { text-transform: uppercase }`;
    element.dataset.demo = '';
    target.append(style);
  },
});
