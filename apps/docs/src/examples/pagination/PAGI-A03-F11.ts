import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F11',
  title: 'Table-Footer Layout',
  description: 'A table footer: rows per page, range and pager on one line.',
  expected: 'The table rows follow the footer.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
    ['layout', 'size,info,pager'],
    ['info-placement', 'end'],
  ],
  setup({ doc, element }) {
    const table = doc.createElement('table');
    table.style.inlineSize = '100%';
    element.before(table);
    const show = () => {
      table.replaceChildren();
      const { start, end } = element.getRangeInfo();
      for (let n = start; n <= end; n++) {
        const row = table.insertRow();
        row.insertCell().textContent = String(n);
        row.insertCell().textContent = `Invoice ${1000 + n}`;
      }
    };
    element.addEventListener('war-change', show);
    queueMicrotask(show);
  },
});
