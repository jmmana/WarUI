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
  id: 'DATA-A02-F15',
  title: 'Responsive list and grid switch',
  expected:
    'The layout switches at the configured width and reports the reason.',
  controls: [
    {
      name: 'breakpoint',
      label: 'Grid from width (px)',
      type: 'number',
      default: 600,
    },
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(9);
    list.responsiveLayout = {
      breakpoints: [
        { minWidth: 0, layout: 'list' },
        { minWidth: Number(values.breakpoint), layout: 'grid' },
      ],
    };
    list.addEventListener('layoutChange', (event) => {
      const detail = (event as CustomEvent<{ layout: string; reason: string }>)
        .detail;
      log(`${detail.layout} (${detail.reason})`);
    });
  },
});
