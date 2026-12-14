import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Contact ${i + 1}`,
    email: `contact${i + 1}@example.test`,
  }));
void html;

export default datalistExample({
  id: 'DATA-A02-F02',
  title: 'Header and footer templates',
  expected:
    'The header count updates with the dataset size. With sticky options the header and footer stay pinned while items scroll.',
  controls: [
    check('header', 'Header', true),
    check('footer', 'Footer', true),
    check('stickyHeader', 'Sticky header', true),
    check('stickyFooter', 'Sticky footer', true),
    {
      name: 'size',
      label: 'Dataset size',
      type: 'number',
      default: 120,
      min: 0,
      max: 500,
    },
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(Number(values.size));
    if (values.header)
      list.headerTemplate = (c) =>
        html`Showing ${c.visibleCount} of ${c.total}`;
    if (values.footer) list.footerTemplate = () => html`End of results`;
    list.stickyHeader = !!values.stickyHeader;
    list.stickyFooter = !!values.stickyFooter;
    log(`header ${values.header ? 'on' : 'off'}`);
  },
});
