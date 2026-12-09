import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F20',
  'Virtualised Long Lists on Touch',
  'A sheet with 10,000 options keeps only the visible rows in the DOM.',
  {
    attributes: [
      ['label', 'Product'],
      ['virtual', true],
      ['mobile-mode', 'sheet'],
      ['mobile-breakpoint', '4000'],
    ],
    options: many,
    actions: { Open: (e) => e.show() },
    state: (el) =>
      `options: ${many.length} | rows in DOM: ${el.shadowRoot?.querySelectorAll('[part~=option]').length ?? 0}`,
  },
);
