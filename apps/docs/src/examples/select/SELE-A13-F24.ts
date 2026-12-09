import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F24',
  'Virtualised list with aria-setsize and aria-posinset',
  'Only visible rows are in the page, each with its position among 10,000.',
  {
    attributes: [
      ['label', 'Rows'],
      ['virtual', true],
    ],
    options: many,
    setup: (el, target) => {
      const count = el.ownerDocument.createElement('output');
      const update = () => {
        const rows = el.shadowRoot?.querySelectorAll('[role=option]') ?? [];
        const last = rows[rows.length - 1];
        count.textContent = `rows in DOM: ${rows.length}, last position: ${last?.getAttribute('aria-posinset') ?? '-'} of ${last?.getAttribute('aria-setsize') ?? '-'}`;
      };
      el.addEventListener('war-highlight-change', () => setTimeout(update, 50));
      target.append(count);
    },
  },
);
