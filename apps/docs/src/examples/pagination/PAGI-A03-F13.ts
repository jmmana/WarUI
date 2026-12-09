import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F13',
  title: 'Info Text Presentation and Templates',
  description: 'The summary text is set by template and its look by CSS part.',
  expected: 'Switch templates; the part styles it as small italics.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ doc, element, target, button }) {
    const style = doc.createElement('style');
    style.textContent =
      '[data-info]::part(info) { font-style: italic; font-size: 0.85em }';
    element.dataset.info = '';
    target.append(style);
    for (const template of [
      '{start}-{end} / {total}',
      'Page {page} of {pageCount}',
    ])
      button(template, () => {
        element.infoTemplate = template;
      });
  },
});
